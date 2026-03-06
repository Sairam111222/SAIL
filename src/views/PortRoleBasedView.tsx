import { useAuth } from "../contexts/AuthContext";
import { PortManagerView } from "./PortManagerView";
import { PortOperationsView } from "./PortOperationsView";

export function PortRoleBasedView() {
    const { role } = useAuth();

    if (role === 'port') {
        return <PortManagerView />;
    }

    return <PortOperationsView />;
}
