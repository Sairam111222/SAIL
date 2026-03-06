import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
try:
    import email_config as config
except ImportError:
    from . import email_config as config
import datetime
import random

def generate_mock_data():
    """
    Generates mock logistics optimization results focusing on inventory shortages.
    Returns a dictionary grouped by plant.
    """
    plants = ["Rourkela Steel Plant", "Bhilai Steel Plant", "Durgapur Steel Plant", "Bokaro Steel Plant", "IISCO Steel Plant"]
    raw_materials = ["Coking Coal", "Iron Ore Fines", "Limestone", "Dolomite"]
    
    data = {}
    
    for plant in plants:
        plant_data = []
        # Simulate shortage for 1-3 materials per plant
        num_shortages = random.randint(1, 3)
        materials_short = random.sample(raw_materials, num_shortages)
        
        for material in materials_short:
            current_inv = random.randint(5000, 20000)
            demand_15_day = current_inv + random.randint(10000, 50000) # Ensure shortage
            shortage = demand_15_day - current_inv
            
            plant_data.append({
                "material": material,
                "inventory": f"{current_inv:,} MT",
                "demand_15_day": f"{demand_15_day:,} MT",
                "shortage": f"{shortage:,} MT",
                "status": "CRITICAL" if shortage > 30000 else "WARNING"
            })
        
        data[plant] = plant_data
        
    return data

def format_email_body(data):
    """
    Formats the logistics data into a professional HTML report.
    """
    html = """
    <html>
    <head>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; line-height: 1.6; background-color: #f4f6f9; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; background: #fff; padding: 0; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; }
        .header { background-color: #1e3a8a; color: #fff; padding: 20px 30px; }
        .header h2 { margin: 0; font-size: 24px; }
        .content { padding: 30px; }
        .alert-box { background-color: #fff1f2; border-left: 4px solid #e11d48; padding: 15px; margin-bottom: 25px; color: #881337; }
        .plant-card { border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 25px; overflow: hidden; }
        .plant-header { background-color: #f8fafc; padding: 12px 20px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #0f172a; display: flex; justify-content: space-between; align-items: center; }
        table { width: 100%; border-collapse: collapse; }
        th { text-align: left; padding: 12px 20px; color: #64748b; font-size: 12px; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; bg-color: #fff; }
        td { padding: 12px 20px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; }
        .badge-critical { background-color: #fee2e2; color: #991b1b; }
        .badge-warning { background-color: #fef3c7; color: #92400e; }
        .footer { background-color: #f8fafc; padding: 20px 30px; text-align: center; color: #64748b; font-size: 12px; border-top: 1px solid #e2e8f0; }
    </style>
    </head>
    <body>
    <div class="container">
        <div class="header">
            <h2>SAIL Logistics: Inventory Criticality Report</h2>
        </div>
        <div class="content">
            <div class="alert-box">
                <strong>Attention Required:</strong> The following plants are projected to have insufficient inventory to meet the 15-day demand forecast. Immediate procurement or diversion actions are recommended.
            </div>
    """
    
    for plant_name, items in data.items():
        html += f"""
        <div class="plant-card">
            <div class="plant-header">
                <span>{plant_name}</span>
            </div>
            <table>
                <tr>
                    <th>Material</th>
                    <th>Current Inventory</th>
                    <th>15-Day Demand</th>
                    <th>Shortage</th>
                    <th>Status</th>
                </tr>
        """
        for item in items:
            badge_class = "badge-critical" if item['status'] == "CRITICAL" else "badge-warning"
            html += f"""
                <tr>
                    <td><strong>{item['material']}</strong></td>
                    <td style="color: #64748b;">{item['inventory']}</td>
                    <td>{item['demand_15_day']}</td>
                    <td style="color: #e11d48; font-weight: bold;">{item['shortage']}</td>
                    <td><span class="badge {badge_class}">{item['status']}</span></td>
                </tr>
            """
        html += """
            </table>
        </div>
        """
        
    html += """
        </div>
        <div class="footer">
            <p>Generated by SAIL Port Voyage Optimization System AI</p>
            <p>This is an automated message. Please do not reply directly to this email.</p>
        </div>
    </div>
    </body>
    </html>
    """
    return html

def send_email():
    """
    Sends the email using credentials from config.py
    Returns a dict with 'status' and 'message'.
    """
    data = generate_mock_data()
    email_body = format_email_body(data)
    
    msg = MIMEMultipart()
    msg['From'] = config.SENDER_EMAIL
    msg['To'] = ", ".join(config.RECIPIENTS)
    msg['Subject'] = f"Alert: Inventory Shortage Report - {datetime.date.today()}"
    
    msg.attach(MIMEText(email_body, 'html'))
    
    print("Attempting to send email...")
    print(f"From: {config.SENDER_EMAIL}")
    print(f"To: {config.RECIPIENTS}")
    
    try:
        if "your_email" in config.SENDER_EMAIL:
            print("\n[WARNING] Default credentials detected in config.py.")
            return {
                "status": "success", 
                "message": "Mock email generated (Default credentials detected). Check server logs for content.",
                "mock_content": email_body
            }

        server = smtplib.SMTP(config.SMTP_SERVER, config.SMTP_PORT)
        server.starttls()
        server.login(config.SENDER_EMAIL, config.SENDER_PASSWORD)
        text = msg.as_string()
        server.sendmail(config.SENDER_EMAIL, config.RECIPIENTS, text)
        server.quit()
        print("Email sent successfully!")
        return {"status": "success", "message": f"Email sent to {config.RECIPIENTS}"}
        
    except Exception as e:
        print(f"Failed to send email: {e}")
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    send_email()
