import { Link } from "react-router-dom";

export const FormulationLogTestTable = (props:{ getformulationLogsTest:Array<{
    id: number;
    name: string;
    type: string;
    primary_formulation_id: number;
    all_formulation_ids: number[];
    url: string;
    created_by: number;
    updated_by: number;
    created_at: string;
    updated_at: string;
  }> }) => {
     const {getformulationLogsTest} = props

    return   <div className="table-responsive">
    <table className="table withoutStrips">
      <thead>
        <tr>
          <th>
            Name
          </th>
          <th>Link</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {getformulationLogsTest &&
          getformulationLogsTest.length > 0 ? (
          <>
            {
              getformulationLogsTest.map((val, index) => {
                return <tr key={index}>
                 
                  <td scope="col">
                    {val.name}
                  </td>
                  <td scope="col">
                  <Link to={`/test/${val.primary_formulation_id}/${val.id}`} style={{ marginRight: '8px' }}>{val.url}</Link>
                  </td>
                  <td scope="col">
                    {val.type}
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
};