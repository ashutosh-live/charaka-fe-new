import { useParams } from "react-router-dom";

export const ViewComparedFormulation = () => {
    const params = useParams();
    // const location = useLocation();
    const comparedFormulationId: number | null = params && params.compared_formulation_id ? +params.compared_formulation_id : null;
    return (
        <div>

        </div>
    )
}