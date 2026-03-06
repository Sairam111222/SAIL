const API_BASE_URL = "http://localhost:5000";

export interface OptimizationRequest {
    vessel_id?: string;
    vessel_name?: string;
    quantity?: number;
    cargo_type?: "COAL" | "LIMESTONE";
    origin?: string;
    weather_delays?: Record<string, number>;
}

export interface OptimizationResponse {
    status: string;
    message: string;
    dispatch_plan?: {
        port_allocations: Array<{
            port: string;
            plant: string;
            quantity: number;
        }>;
        total_cost: number;
        cost_breakdown: Record<string, number>;
    };
}

export async function optimizeVessel(data: OptimizationRequest = {}): Promise<OptimizationResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/optimize`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Optimization failed");
        }

        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
}
