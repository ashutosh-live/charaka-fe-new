import * as Images from "../../assets/images";
import _ from "lodash";
import {ImageWithUrl} from "../../helper";


const SearchReplacementData: any = [
    {
        id: 1,
        photo_url: "https://teamtalentelgia.com/charaka/html/images/banana%202.png",
        plant_name: "Banana",
        plant_part: "Stem",
        food_category: "Sweetener, Flavouring",
        functionalities: "Texturizer, Emulsifier, Anticaking agent, Bulking agent",
    },
    {
        id: 2,
        photo_url: "https://teamtalentelgia.com/charaka/html/images/banana%202.png",
        plant_name: "Banana",
        plant_part: "Stem",
        food_category: "Sweetener, Flavouring",
        functionalities: "Texturizer, Emulsifier, Anticaking agent, Bulking agent",
    },
    {
        id: 3,
        photo_url: "https://teamtalentelgia.com/charaka/html/images/banana%202.png",
        plant_name: "Banana",
        plant_part: "Stem",
        food_category: "Sweetener, Flavouring",
        functionalities: "Texturizer, Emulsifier, Anticaking agent, Bulking agent",
    },
    {
        id: 4,
        photo_url: "https://teamtalentelgia.com/charaka/html/images/banana%202.png",
        plant_name: "Banana",
        plant_part: "Stem",
        food_category: "Sweetener, Flavouring",
        functionalities: "Texturizer, Emulsifier, Anticaking agent, Bulking agent",
    },
    {
        id: 5,
        photo_url: "https://teamtalentelgia.com/charaka/html/images/banana%202.png",
        plant_name: "Banana",
        plant_part: "Stem",
        food_category: "Sweetener, Flavouring",
        functionalities: "Texturizer, Emulsifier, Anticaking agent, Bulking agent",
    }
]

export const SearchReplacementComponent = () => {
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
                            <th scope="col">Food Category</th>
                            <th scope="col">Functionalities</th>
                            <th scope="col" className="text-center">Add Logs</th>
                            <th scope="col"/>
                        </tr>
                        </thead>
                        <tbody>

                        {
                            SearchReplacementData && SearchReplacementData.length > 0 ?
                                <>
                                    {
                                        _.map(SearchReplacementData, (replacement: any, index: number) =>
                                        <tr key={index}>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="avatarImg">
                                                        <ImageWithUrl src={replacement.photo_url}/>
                                                    </div>
                                                    <span>Banana</span>
                                                </div>
                                            </td>
                                            <td>Stem</td>
                                            <td>Sweetener, Flavouring</td>
                                            <td>Texturizer, Emulsifier, Anticaking agent, Bulking agent</td>
                                            <td className="text-center">
                                                <a className="cursor-pointer">
                                                    <img src={Images.PlusGraySvg}/>
                                                </a>
                                            </td>
                                            <td className="text-center">
                                                <a className="cursor-pointer">
                                                    <img src={Images.DeleteGraySvg}/>
                                                </a>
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