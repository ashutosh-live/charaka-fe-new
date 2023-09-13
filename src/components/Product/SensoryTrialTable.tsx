import { Link } from "react-router-dom";
import * as Images from '../../assets/images';
import { useAppDispatch } from "../../hooks";
import { openDialog } from "../../slices";
import { deleteFormulationTrial, getSensoryTrialForEdit, getTrialByFormulationId } from "../../slices/productKpis";
import { CONFIRMATION_BOX } from "../DialogComponents";
import { ADD_PRODUCT_SENSORY_TRIAL } from "../DialogComponents";

export const SensoryTrialTable = (props: {productFormulationTrialList: Array<any>, formulationId: number,workFlowStatus:string}) => {
    const { productFormulationTrialList, formulationId ,workFlowStatus} = props;
    const dispatch = useAppDispatch();

    // const handleEdit = (index: number, configSettings: any) => {
    //     dispatch(getSensoryTrialForEdit(productFormulationTrialList[index]))
    //     dispatch(
    //       openDialog({
    //         config: configSettings,
    //         options: {
    //           formulationId,
    //           className: 'sensoryForm',
              
    //         },
    //       })
    //     );
    // }
    // const handleDelete = (formulationTrialId: number) => {
    //     dispatch(
    //       openDialog({
    //         config: CONFIRMATION_BOX,
    //         options: {
    //           confirmationText: `Are you sure you want to delete?`,
    //           submit: async () => {
    //             dispatch(deleteFormulationTrial([formulationTrialId], async () => {
    //                 await dispatch(getTrialByFormulationId(formulationId))
    //             }));
    //           },
    //         },
    //       })
    //     );
    //   };


      // EDIT_PRODUCT_FORMULATION, clickedGroup
      const openAddTrialModal = (
        configSettings: any,
        // editGroup: any
      ) => {
        dispatch(
          openDialog({
            config: configSettings,
            options: {
              className: 'sensoryForm',
              formulationId,
              
            },
          })
        );
      };


    return <>
    
    <div>
    <div className="d-flex flex-wrap mb-4 align-items-center">
         
    <h4 className="m-0">Sensory Evaluation Trials</h4>
    <button type="button" disabled={workFlowStatus ==='trial_complete'} style={{ padding: '6px 28px' }} className="btn btn-primary ms-auto" onClick={() => openAddTrialModal(ADD_PRODUCT_SENSORY_TRIAL)}>Add New</button>
    </div>
    <div className="addTables my-4">
    <div className="table-responsive">
        <table className="table withoutStrips">
          <thead>
            <tr>
              <th>
                  S.no
              </th>
              {/* <th>KPI</th>
              <th>KPI Value</th> */}
              <th>Evaluated By</th>
              {/* <th>Username (external only)</th> */}
              <th>Date</th>
              {/* <th>Actions</th> */}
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
                      {/* <td scope="col">
                        {val.sensory_evaluation_kpi}
                      </td>
                      <td scope="col">
                        {val.sensory_evaluation_kpi_value}
                      </td> */}
                      <td scope="col">
                        {val.first_name ? val.first_name +' '+ (val.last_name || '') : '-'}
                      </td>

                      {/* <td scope="col">
                        {val.sensory_evaluation_kpi_user_name || '-'} 
                      </td> */}
                      <td scope="col">
                        {val.assessment_date && new Date(val.assessment_date).toISOString().substring(0, 10)} 
                      </td>                
                      {/* <td colSpan={2} scope="col" >
                    
                        <Link
                          className="tableBtn cursor-pointer"
                          to={''}
                        >
                          <img
                            src={Images.EditSvg}
                            alt={Images.EditSvg}
                            aria-hidden={true}
                            onClick={() => handleEdit(index, ADD_PRODUCT_SENSORY_TRIAL)}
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
                      </td> */}
                    </tr>
                  })
                }
              </>
            ) : (
              <>
                <tr>
                  <td colSpan={8}>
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
      </div>
    </div>
    </div>
  </>
}