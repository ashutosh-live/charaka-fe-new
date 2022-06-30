import { useAppDispatch } from "../../hooks";
import { openDialog, UserDetailsInterface, revokeUserEmailProductAccess } from "../../slices";
import * as images from '../../assets/images/index';
import { CONFIRMATION_BOX } from "../DialogComponents";

interface AlreadySharedProductListProps {
    productId: string | number;
    sharedUserData: UserDetailsInterface[];
    disabled?: boolean | false;
    handleRevokeCancel: () => void;
}

const AlreadySharedProductList = (props: AlreadySharedProductListProps) => {
    const { productId, sharedUserData, handleRevokeCancel, disabled } = props;

    const dispatch = useAppDispatch();

    const handleRevokeUser = async (userId: number) => {
        if (productId && userId) {
            await dispatch(revokeUserEmailProductAccess(productId, userId));
        }
        await handleRevokeCancel();
    }

    const openConfirmationDialog = (userId: number) => {
        if(disabled) return null;
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to revoke this email?",
                submit: async () => await handleRevokeUser(userId),
                close: () => handleRevokeCancel()
            }
        }));
    }
    if(!(sharedUserData && sharedUserData.length > 0)){
        return null;
    }
    return (
        <div>
            <h4 className="mb-3">Product already shared with :</h4>
            <div className="emails--list">
                <div className="table-responsive sharedTableScroll">
                    <table className="table table-striped">
                        <thead>
                        <tr>
                            <th scope="col">Email</th>
                            <th scope="col" className="text-end">Revoke Access</th>
                        </tr>
                        </thead>
                        <tbody>
                        {
                            sharedUserData && sharedUserData.map((user: UserDetailsInterface, index: number) => (
                                    <tr key={index}>
                                        <td className="text-start">{user.email}</td>
                                        <td className="text-end">
                                            <div>
                                                {
                                                    !disabled &&
                                                    <img className={"cursor-pointer"}
                                                         src={images.CloseImageRedIcon}
                                                         onClick={() => openConfirmationDialog(user.id)} />
                                                }
                                            </div>
                                        </td>
                                    </tr>
                                )
                            )
                        }
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default AlreadySharedProductList;