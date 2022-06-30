import * as Images from "../../assets/images";
import _ from "lodash";
import {encrypt, FilterReplacementListData, ImageWithUrl, S3ProductImage} from "../../helper";
import { useAppSelector } from "../../hooks";
import {PlantFunctionalityInterface, SearchReplacementListInterface, UserProductPhotosInterface} from "../../slices";
import {Link, useParams} from "react-router-dom";
import React from "react";

interface SearchReplacementComponentProps {
    productId: number;
    deleteSearchAdditive: Function;
}

export const SearchReplacementComponent = (props: SearchReplacementComponentProps) => {
    const { deleteSearchAdditive } = props;
    const params = useParams();
    const data = useAppSelector((state) => state.searchReplacement.searchReplacementList);
    const filteredData = FilterReplacementListData(data);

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
                            <th scope="col" className="text-center">Add Logs</th>
                            <th scope="col"/>
                        </tr>
                        </thead>
                        <tbody>

                        {
                            filteredData && filteredData.length > 0 ?
                                <>
                                    {
                                        _.map(filteredData, (replacement: any, index: number) =>
                                            <tr key={index}>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <div className="avatarImg">
                                                            <S3ProductImage image={replacement.plantImage}
                                                                            src={Images.DefaultProduct}
                                                                            alt=""/>
                                                        </div>
                                                        <span>{replacement.plantName}</span>
                                                    </div>
                                                </td>
                                                <td>{replacement.plantParts}</td>
                                                <td>{replacement.plantForm}</td>
                                                <td>{replacement.functionalities.length  ? replacement.functionalities.join(", ") : "N/A"}</td>
                                                <td className="text-center">
                                                    <Link to={`/productLogs/${params.product_id}/${encrypt(replacement.replacement_id)}`} className="cursor-pointer">
                                                        <img src={Images.PlusGraySvg}/>
                                                    </Link>
                                                </td>
                                                <td className="text-center">
                                                    <span className="cursor-pointer" onClick={()=> deleteSearchAdditive(replacement.replacement_id)}>
                                                        <img src={Images.DeleteGraySvg}/>
                                                    </span>
                                                </td>
                                            </tr>
                                        )}
                                </>
                                :
                                <>
                                    <tr>
                                        <td colSpan={6}>
                                            No Record Present
                                        </td>
                                    </tr>
                                </>
                        }
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    )
}