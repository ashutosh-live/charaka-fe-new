import * as Images from "../../assets/images";
import _ from "lodash";
import { encrypt, FilterReplacementListData, S3PlantImage } from "../../helper";
import { useAppSelector } from "../../hooks";
import { Link, useParams } from "react-router-dom";
import React, {useEffect, useState} from "react";

interface SearchReplacementComponentProps {
    productId: number;
    deleteSearchAdditive: Function;
}

export const SearchReplacementComponent = (props: SearchReplacementComponentProps) => {
    const { deleteSearchAdditive, productId } = props;
    const params = useParams();
    const [filteredData, setFilteredData] = useState<any>(null);
    const [showAll, toggleShowAll] = useState<boolean>(false);
    const [currentUserProduct, setCurrentUserProduct] = useState<boolean>(false);
    const data = useAppSelector((state) => state.searchReplacement.searchReplacementList);
    const currentUser  = useAppSelector((state) => state.auth.userDetails);
    const productData = useAppSelector((state) => state.product.product);

    useEffect(() => {
        const filteredData = FilterReplacementListData(data);
        setFilteredData(filteredData);
    }, [data]);

    useEffect(() => {
        if (productData && productData.id === productId) {
            setCurrentUserProduct(!!(currentUser && currentUser.id === productData.user_id));
        }
    }, [productData || currentUser]);


    return (
        <>
            <h4 className="mt-4">Selected Replacements</h4>
            <div className="addTables">
                <div className="table-responsive">
                    <table className="table withoutStrips">
                        <thead>
                        <tr>
                            <th scope="col">Plant name</th>
                            <th scope="col">Part of Plant</th>
                            <th scope="col">Form</th>
                            <th scope="col">Functionalities</th>
                            <th scope="col" colSpan={2} className="text-center mw-100px">Add Logs</th>
                        </tr>
                        </thead>
                        <tbody>

                        {
                            filteredData && filteredData.length > 0 ?
                                <>
                                    {
                                        _.map(filteredData, (replacement: any, index: number) => {
                                                if(!showAll && index > 9){
                                                    return null;
                                                }
                                                return (<tr key={index}>
                                                    <td scope="col">
                                                        <div className="d-flex align-items-center">
                                                            <div className="avatarImg">
                                                                <S3PlantImage image={replacement.plantImage}
                                                                              src={Images.DefaultProduct}
                                                                              alt=""/>
                                                            </div>
                                                            <span>{replacement.plantName}</span>
                                                        </div>
                                                    </td>
                                                    <td scope="col">{replacement.plantParts}</td>
                                                    <td scope="col">{replacement.plantForm}</td>
                                                    <td scope="col">{replacement.functionalities ?? "N/A"}</td>
                                                    <td scope="col" colSpan={2} className="text-center mw-100px">
                                                        <Link
                                                            to={`/productReplacementLog/${params.product_id}/${encrypt(replacement.user_product_additive_replacement_id)}`}
                                                            className="tableBtnIcon">
                                                            <img src={Images.PlusGraySvg}/>
                                                        </Link>
                                                        {
                                                            currentUserProduct &&
                                                            <span className="cursor-pointer tableBtnIcon ms-2"
                                                                  onClick={() => deleteSearchAdditive(replacement.user_product_additive_replacement_id)}>
                                                                <img src={Images.DeleteGraySvg}/>
                                                            </span>
                                                        }
                                                    </td>
                                                </tr>)
                                            }
                                        )}
                                </>
                                :
                                <>
                                    <tr>
                                        <td colSpan={6}>
                                            <div
                                                className={"d-flex mt-2 justify-content-center align-items-center flex-wrap"}>
                                                No Record Present
                                            </div>
                                        </td>
                                    </tr>
                                </>
                        }
                        </tbody>
                    </table>
                    {
                        filteredData && filteredData.length > 9 &&
                        <div className="d-flex mt-2 d-flex justify-content-end align-items-center flex-wrap">
                            <button className="btn-primary ms-3 mb-2"
                                    onClick={() => toggleShowAll(!showAll)}>
                                {showAll ? "Show Less" : "Show More"}
                            </button>
                        </div>
                    }
                </div>
            </div>
        </>
    )
}