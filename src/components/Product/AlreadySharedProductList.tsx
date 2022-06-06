import { useAppDispatch } from "../../hooks";
import { openDialog, ProductAlreadySharedWithEmails, revokeUserEmailProductAccess } from "../../slices";
import * as images from '../../assets/images/index';
import { CONFIRMATION_BOX } from "../DialogComponents";

interface AlreadySharedProductListProps {
    productId: string | number;
    emailsProductAlreadySharedWithData: ProductAlreadySharedWithEmails[];
    handleRevokeCancel: () => void;
}

const AlreadySharedProductList = ({ productId, emailsProductAlreadySharedWithData, handleRevokeCancel }: AlreadySharedProductListProps) => {
    const dispatch = useAppDispatch();
    const handleRevokeUser = (userId: number) => {
        if (productId && userId) {
            dispatch(revokeUserEmailProductAccess(productId, userId));
        }
        handleRevokeCancel();
    }

    const openConfirmationDialog = (userId: number) => {
        dispatch(openDialog({
            config: CONFIRMATION_BOX,
            options: {
                confirmationText: "Are you sure you want to revoke user?",
                submit: () => handleRevokeUser(userId),
                close: () => handleRevokeCancel()
            }
        }));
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
                                emailsProductAlreadySharedWithData && emailsProductAlreadySharedWithData.map((data: ProductAlreadySharedWithEmails, index: number) => {
                                    const { user } = data;
                                    return (
                                        <tr key={index}>
                                            <td className="text-start">{user.email}</td>
                                            <td className="text-end"><div><img className="cursor-pointer" src={images.CloseImageRedIcon} onClick={() => openConfirmationDialog(user.id)} /></div></td>
                                        </tr>
                                    )
                                })
                            }
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default AlreadySharedProductList;