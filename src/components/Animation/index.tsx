import { useAppDispatch, useAppSelector } from "../../hooks";
import { Loader } from "../../helper";

const Animation = () => {
    const dispatch = useAppDispatch();
    const loading = useAppSelector((state) => state.animation.animation);
    return (
        <>
            <Loader loading={loading} className="fixed"/>
        </>
    )
}

export default Animation;
