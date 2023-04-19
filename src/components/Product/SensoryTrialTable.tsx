import { Link } from "react-router-dom";
import * as Images from '../../assets/images';
import { useAppDispatch } from "../../hooks";
import { openDialog } from "../../slices";
import { deleteFormulationTrial, getSensoryTrialForEdit, getTrialByFormulationId } from "../../slices/productKpis";
import { CONFIRMATION_BOX } from "../DialogComponents";

export const SensoryTrialTable = (props: {productFormulationTrialList: Array<any>, formulationId: number}) => {
    const { productFormulationTrialList, formulationId } = props;
    const dispatch = useAppDispatch();
    const handleEdit = (index: number) => {
        dispatch(getSensoryTrialForEdit(productFormulationTrialList[index]))
    }
    const handleDelete = (formulationTrialId: number) => {
        dispatch(
          openDialog({
            config: CONFIRMATION_BOX,
            options: {
              confirmationText: `Are you sure you want to delete?`,
              submit: async () => {
                dispatch(deleteFormulationTrial([formulationTrialId], async () => {
                    await dispatch(getTrialByFormulationId(formulationId))
                }));
              },
            },
          })
        );
      };
    return <table className="table withoutStrips my-5">
    <thead>
      <tr>
        <th scope="col">Formulation Trials</th>
      </tr>
      <tr>
        <th>
            S.no
        </th>
        <th>KPI</th>
        <th>KPI Value</th>
        <th>User</th>
        <th>Entry By</th>
        <th>Actions</th>
      </tr>
    </thead>
    <tbody>
      {productFormulationTrialList &&
      productFormulationTrialList.length > 0 ? (
        <>
          {
            productFormulationTrialList.map((val, index) => {
                return <tr key={index}>
                <td scope="col">
                  {index + 1}
                </td>
                <td scope="col">
                  {val.sensory_evaluation_kpi}
                </td>
                <td scope="col">
                  {val.sensory_evaluation_kpi_value}
                </td>
                <td scope="col">
                  {`${val.first_name} ${val.last_name || ''}`}
                </td>
                <td scope="col">
                  {val.sensory_evaluation_kpi_user_name}
                </td>
                <td colSpan={2} scope="col" className="text-end">
              
                  <Link
                    className="tableBtn cursor-pointer"
                    to={''}
                  >
                    <img
                      src={Images.EditSvg}
                      alt={Images.EditSvg}
                      aria-hidden={true}
                      onClick={() => handleEdit(index)}
                    />
                  </Link>

                  <Link
                    className="tableBtn cursor-pointer"
                    to={''}
                  >
                    <img
                      src={Images.DeleteBlackSvg}
                      alt={Images.DeleteBlackSvg}
                      aria-hidden={true}
                      onClick={() =>
                        handleDelete(val.id)
                      }
                    />
                  </Link>
                </td>
              </tr>
            })
          }
        </>
      ) : (
        <>
          <tr>
            <td colSpan={6}>
              <div
                className={
                  'd-flex mt-2 justify-content-center align-items-center flex-wrap'
                }
              >
                No Record Present
              </div>
            </td>
          </tr>
        </>
      )}
    </tbody>
  </table>
}