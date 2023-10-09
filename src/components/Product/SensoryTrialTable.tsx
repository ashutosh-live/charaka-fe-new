import { Link } from "react-router-dom";
import * as Images from '../../assets/images';
import { useAppDispatch } from "../../hooks";
import { openDialog } from "../../slices";
import { deleteFormulationTrial, getSensoryTrialForEdit, getTrialByFormulationId } from "../../slices/productKpis";
import { CONFIRMATION_BOX } from "../DialogComponents";
import { ADD_PRODUCT_SENSORY_TRIAL } from "../DialogComponents";

const filterSensoryTrailTable = (data: Array<any>) => {
  const uniqueRecords: Array<{
    user_product_formulation_id: number;
    sensory_evaluation_kpi_user_id: number;
    updated_at: string;
    updated_by: number | null;
    created_by: number;
    created_at: string;
    first_name: string;
    last_name: string | null;
    assessment_date: string; 
  }> = [];
  const seenUserIds: { [key: number]: boolean } = {}; 

  data.forEach(record => {
    const userId = record.sensory_evaluation_kpi_user_id;

    if (!seenUserIds[userId]) {
      seenUserIds[userId] = true;
      const uniqueRecord = {
        user_product_formulation_id: record.user_product_formulation_id,
        sensory_evaluation_kpi_user_id: userId,
        updated_at: record.updated_at,
        updated_by: record.updated_by,
        created_by: record.created_by,
        created_at: record.created_at,
        first_name: record.first_name,
        last_name: record.last_name,
        assessment_date: record.assessment_date,
      };

      uniqueRecords.push(uniqueRecord);
    }
  });
  return uniqueRecords;
};


export const SensoryTrialTable = (props: { productFormulationTrialList: Array<any>, formulationId: number, workFlowStatus: string }) => {
  const { productFormulationTrialList, formulationId, workFlowStatus } = props;
  const dispatch = useAppDispatch();
   const dataFilter = filterSensoryTrailTable(productFormulationTrialList)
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
        <button type="button" disabled={workFlowStatus === 'trial_complete'} style={{ padding: '6px 28px' }} className="btn btn-primary ms-auto" onClick={() => openAddTrialModal(ADD_PRODUCT_SENSORY_TRIAL)}>Add New</button>
      </div>
      <div className="addTables my-4">
        <div className="table-responsive">
          <table className="table withoutStrips">
            <thead>
              <tr>
                <th>
                  S.no
                </th>
                <th>Evaluated By</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {dataFilter &&
                dataFilter.length > 0 ? (
                <>
                  {
                    dataFilter.map((val, index) => {
                      return <tr key={index}>
                        <td scope="col">
                          {index + 1}
                        </td>
                        <td scope="col">
                          {val.first_name ? val.first_name + ' ' + (val.last_name || '') : '-'}
                        </td>
                        <td scope="col">
                          {val.assessment_date && new Date(val.assessment_date).toISOString().substring(0, 10)}
                        </td>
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