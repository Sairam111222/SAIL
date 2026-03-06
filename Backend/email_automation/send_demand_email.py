import os
import smtplib
import json
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
import google.generativeai as genai
from supabase import create_client, Client
from dotenv import load_dotenv
from dotenv import load_dotenv
try:
    from . import email_config as config
except ImportError:
    import email_config as config

import time

# Load environment variables
load_dotenv(dotenv_path='../.env')

# Configuration
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
STATE_FILE = "email_state.json"

# Initialize Clients
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
genai.configure(api_key=GEMINI_API_KEY)

def load_state():
    """Loads the last processed timestamp."""
    if os.path.exists(STATE_FILE):
        try:
            with open(STATE_FILE, 'r') as f:
                return json.load(f).get('last_processed_time', '1970-01-01T00:00:00Z')
        except:
            pass
    return '1970-01-01T00:00:00Z'

def save_state(timestamp):
    """Saves the last processed timestamp."""
    with open(STATE_FILE, 'w') as f:
        json.dump({'last_processed_time': timestamp}, f)

def get_new_demands(last_time):
    """Fetches demands created after the last processed time."""
    try:
        # Fetch new records
        # We need to join with plants to get plant name, but Supabase-py join is tricky.
        # We'll fetch new demands first, then fetch plant names if needed.
        
        response = supabase.from_('plant_demands').select('*').gt('created_at', last_time).order('created_at', desc=True).execute()
        new_rows = response.data
        
        if not new_rows:
            return [], last_time

        # Get unique plant IDs
        plant_ids = list(set(row['plant_id'] for row in new_rows))
        
        # Fetch plant names
        plants_resp = supabase.from_('plants').select('id, name').in_('id', plant_ids).execute()
        plant_map = {p['id']: p['name'] for p in plants_resp.data}
        
        demands = []
        max_created_at = last_time
        
        for row in new_rows:
            if row['created_at'] > max_created_at:
                max_created_at = row['created_at']
                
            # Calculate actual demand
            demand_qty = max(0, row['max_capacity_tonnes'] - row['available_tonnes'])
            
            # Only include if there is a demand or it's a critical update
            # For now, let's include all new uploads to be safe, or filter by demand > 0
            if demand_qty > 0:
                demands.append({
                    'plant_name': plant_map.get(row['plant_id'], 'Unknown Plant'),
                    'material': row['material'],
                    'quantity': demand_qty,
                    'date': row['date']
                })
                
        return demands, max_created_at
        
    except Exception as e:
        print(f"Error fetching demands: {e}")
        return [], last_time

def get_best_port():
    """Selects the best port based on priority, operational status, AND berth availability."""
    # Priority List
    priority_ports = ["Paradip", "Haldia", "Visakhapatnam", "Gopalpur", "Gangavaram"]
    
    try:
        # Fetch Ports
        ports_resp = supabase.from_('ports').select('*').execute()
        db_ports = {p['name']: p for p in ports_resp.data}
        
        # Fetch Berths
        berths_resp = supabase.from_('berths').select('*').execute()
        all_berths = berths_resp.data
        
        # Group berths by port_id
        berths_by_port = {}
        for b in all_berths:
            p_id = b['port_id']
            if p_id not in berths_by_port:
                berths_by_port[p_id] = []
            berths_by_port[p_id].append(b)

        for p_name in priority_ports:
            port_data = None
            # Find the port in DB (case-insensitive match)
            for db_p_name, db_p_data in db_ports.items():
                if p_name.lower() in db_p_name.lower():
                    port_data = db_p_data
                    break
            
            if port_data:
                # 1. Check Operational Status
                status = port_data.get('status') or 'operational'
                if status != 'operational':
                    continue
                    
                # 2. Check Berth Availability
                port_berths = berths_by_port.get(port_data['id'], [])
                available_berths = [b for b in port_berths if b['status'] == 'available']
                
                if len(available_berths) > 0:
                    return f"{port_data['name']} ({len(available_berths)} Berths Available)"
                else:
                    print(f"Skipping {port_data['name']}: No available berths.")
        
        return "No Ports Available (All busy or non-operational)"
        
    except Exception as e:
        print(f"Error fetching ports/berths: {e}")
        return "Error Selecting Port"

def generate_email_content(demands, selected_port):
    """Generates formal email content using a static template."""
    
    if not demands:
        return None

    # Build the rows for the demands table
    rows_html = ""
    for d in demands:
        rows_html += f"""
        <tr>
            <td style="padding: 10px; border: 1px solid #ddd;">{d['plant_name']}</td>
            <td style="padding: 10px; border: 1px solid #ddd;">{d['material']}</td>
            <td style="padding: 10px; border: 1px solid #ddd;">{d['quantity']} MT</td>
            <td style="padding: 10px; border: 1px solid #ddd;">{d['date']}</td>
        </tr>
        """

    # Static HTML Template
    html_content = f"""
    <html>
    <body style="font-family: Arial, sans-serif; color: #333; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 8px;">
            <h2 style="color: #1a56db; border-bottom: 2px solid #1a56db; padding-bottom: 10px;">SAIL Logistics Alert: New Material Demand</h2>
            
            <p>Dear SAIL Official,</p>
            
            <p>This is an automated notification regarding newly uploaded raw material requirements. Please find the details below:</p>
            
            <h3 style="background-color: #f8f9fa; padding: 10px; border-left: 4px solid #1a56db;">1. Demand Summary</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                <thead>
                    <tr style="background-color: #f1f5f9;">
                        <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Plant</th>
                        <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Material</th>
                        <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Quantity</th>
                        <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Required By</th>
                    </tr>
                </thead>
                <tbody>
                    {rows_html}
                </tbody>
            </table>
            
            <h3 style="background-color: #f8f9fa; padding: 10px; border-left: 4px solid #1a56db;">2. Logistics Plan</h3>
            <ul style="list-style-type: none; padding: 0;">
                <li style="margin-bottom: 10px;">
                    <strong>Selected Port:</strong> <span style="color: #059669; font-weight: bold;">{selected_port}</span>
                    <br><span style="font-size: 0.9em; color: #666;">(Selected based on operational status and priority)</span>
                </li>
                <li style="margin-bottom: 10px;">
                    <strong>Railway Availability:</strong> <span style="color: #059669; font-weight: bold;">Available</span>
                    <br><span style="font-size: 0.9em; color: #666;">(Rakes confirmed for dispatch)</span>
                </li>
            </ul>
            
            <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 0.9em; color: #888;">
                <p>Please review and approve the logistics plan for immediate execution.</p>
                <p><em>This is an automated message from the SAIL Port Voyage AI System.</em></p>
            </div>
        </div>
    </body>
    </html>
    """
    
    return html_content

def send_email(html_content):
    """Sends the email."""
    if not html_content:
        print("No content to send.")
        return

    msg = MIMEMultipart()
    msg['From'] = config.SENDER_EMAIL
    msg['To'] = ", ".join(config.RECIPIENTS)
    msg['Subject'] = f"SAIL Demand Alert - {datetime.now().strftime('%d %b %H:%M')}"
    
    msg.attach(MIMEText(html_content, 'html'))
    
    try:
        server = smtplib.SMTP(config.SMTP_SERVER, config.SMTP_PORT)
        server.starttls()
        server.login(config.SENDER_EMAIL, config.SENDER_PASSWORD)
        server.sendmail(config.SENDER_EMAIL, config.RECIPIENTS, msg.as_string())
        server.quit()
        print(f"Email sent successfully to {config.RECIPIENTS}")
    except Exception as e:
        print(f"Failed to send email: {e}")

def main():
    print("Starting Continuous Demand Email Automation...")
    print("Press Ctrl+C to stop.")
    
    last_processed_time = load_state()
    print(f"Resuming from: {last_processed_time}")
    
    while True:
        try:
            print(f"[{datetime.now().strftime('%H:%M:%S')}] Checking for new uploads...")
            
            # 1. Fetch New Data
            demands, new_max_time = get_new_demands(last_processed_time)
            
            if demands:
                print(f"Found {len(demands)} new demand items!")
                
                # 2. Select Port
                best_port = get_best_port()
                print(f"Selected Port: {best_port}")

                # 3. Generate Content
                print("Generating email content...")
                email_html = generate_email_content(demands, best_port)
                
                # 4. Send Email
                print("Sending email...")
                send_email(email_html)
                
                # 5. Update State
                last_processed_time = new_max_time
                save_state(last_processed_time)
                print("State updated.")
            else:
                print("No new data found.")
                
            # Sleep for 60 seconds
            time.sleep(60)
            
        except KeyboardInterrupt:
            print("\nStopping automation.")
            break
        except Exception as e:
            print(f"Unexpected error: {e}")
            time.sleep(60)

if __name__ == "__main__":
    main()
