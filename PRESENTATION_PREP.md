# SAIL Project Presentation Preparation & Research Validation

## 1. Project Overview
**Project Name:** SAIL Port Voyage AI System
**Goal:** To optimize the end-to-end logistics of raw materials (Coking Coal, Limestone) from origin ports (e.g., Australia) to SAIL steel plants (Bhilai, Bokaro, Rourkela, etc.) via Indian ports.

## 2. Full Workflow Analysis
The system follows a linear, data-driven workflow:

1.  **Data Ingestion & Monitoring**
    *   **Input:** Historical consumption data from plants (Supabase), Live Vessel positions.
    *   **Action:** System monitors current stock levels and incoming shipments.
2.  **Demand Forecasting (The "Brain")**
    *   **Tech:** Temporal Fusion Transformer (TFT) - A state-of-the-art Deep Learning model.
    *   **Output:** 15-day demand forecast for each plant and material.
    *   **Why it matters:** Accurate prediction prevents stockouts and overstocking.
3.  **Logistics Optimization (The "Solver")**
    *   **Tech:** Linear Programming (PuLP).
    *   **Action:** Matches incoming vessels to the best ports and plants.
    *   **Constraints:** Vessel size vs. Port depth, Plant capacity, Weather delays.
    *   **Goal:** Minimize Total Landed Cost (Ocean Freight + Port Handling + Rail Freight + Demurrage).
4.  **Execution & Tracking (The "Eyes")**
    *   **Tech:** Interactive React Map (Leaflet).
    *   **Action:** Real-time tracking of vessels with "Tripwire" alerts for ETA boundaries.
    *   **Port Ops:** Monitoring berth availability to reduce waiting time.
5.  **Alerting & Reporting**
    *   **Tech:** Automated Email System.
    *   **Action:** Notifies stakeholders of new demands and logistics plans.

## 3. Key Features & "Wow" Factors (For Judges)

### 🌟 1. The "Tripwire" Live Map
*   **What it is:** A visually stunning, dark-mode map that tracks vessels in real-time.
*   **The Wow:** Show the **"Tripwire" (Orange Line)**. Explain that when a ship crosses this line (2-3 days out), the system automatically triggers port preparations and rail rake allocation. It's "Proactive" vs. "Reactive".
*   **Visuals:** Custom vessel icons, weather zones, and dynamic route lines.

### 🧠 2. Transformer-Based Forecasting (TFT)
*   **What it is:** We aren't just using simple averages. We use **Temporal Fusion Transformers**.
*   **The Wow:** Mention that this is the same architecture behind LLMs (like GPT), applied to time-series. It learns complex patterns across multiple plants simultaneously.
*   **Benefit:** Higher accuracy means millions saved in inventory holding costs.

### 💰 3. Mathematical Cost Optimization
*   **What it is:** The `LogisticsOptimizer` engine.
*   **The Wow:** Show the **"What-If" Analysis**.
    *   *Scenario:* "What if a cyclone hits Paradip Port?"
    *   *Result:* The system automatically reroutes ships to Visakhapatnam to minimize delay and cost.
    *   *Impact:* Resilience. The system adapts to disruptions instantly.

### 🚢 4. End-to-End Visibility
*   **What it is:** Single pane of glass for the entire supply chain.
*   **The Wow:** We connect the **Sea Leg** (Vessels) with the **Land Leg** (Rail). Most systems do one or the other. We optimize the *handshake* at the port.

## 4. Research Validation & Code Status

| Component | Status | Notes |
| :--- | :--- | :--- |
| **Frontend UI** | ✅ Ready | Premium "Dark Matter" design. Responsive. |
| **Live Map** | ✅ Ready | Interactive. Uses mock movement for demo (smooth). |
| **Forecasting** | ✅ Implemented | `demand_api.py` loads TFT model. Fallback to mock data if model missing. |
| **Optimization** | ✅ Implemented | `solver.py` uses PuLP. Handles constraints correctly. |
| **GenAI** | ⚠️ Partial | Imported in email script but currently unused. **Opportunity:** Enable it to write the email text dynamically. |
| **Data** | ✅ Connected | Supabase integration for Plants/Ports is active. |

## 5. Presentation Strategy (Script Highlights)

1.  **The Hook:** "Steel production stops without coal. Every minute of delay costs thousands of dollars."
2.  **The Solution:** "We built a system that doesn't just track ships—it *thinks*."
3.  **The Demo:**
    *   Start with the **Dashboard** (High-level status).
    *   Jump to **Live Map** (Show a vessel moving).
    *   Click **Optimization** (Run a "What-If" scenario).
    *   Show the **Forecast** (The AI prediction).
4.  **The Closing:** "SAIL Port Voyage AI: From Reactive Logistics to Predictive Intelligence."
