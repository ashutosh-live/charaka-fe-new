import { useState } from 'react';
import { editDefaultSensoryEvaluationKPIByFoodCategoryId } from '../../slices/productKpis';
import { useAppDispatch } from '../../hooks';
import { startAnimation, stopAnimation } from '../../slices';

export const SensoryTable = (props: {
  data: Array<{
    sensory_evaluation_kpi: string;
    low: number;
    mid: number;
    high: number;
  }>;
  component?: string;
}) => {
  const dispatch = useAppDispatch();
  const { data, component = '' } = props;
  const [tableState, setTableState] = useState('Edit');
  const [sensoryEvaluationKPI, setSensoryEvaluationKpi] = useState(data);

  // const headings = data.map(val => {
  //     const json = JSON.parse(val.description as string);
  //     const keyArray = (json as Array<any>).map(jsonItem => jsonItem.key.toLowerCase());
  //     return keyArray;
  // }).reduce((a, b) => {
  //     return a.concat(b)
  // })
  // const setOfHeadings = Array.from(new Set(headings));
  // const emptyArray: Array<any> = [];
  // data.forEach(val => {
  //     emptyArray.push(Array.from(new Set(headings)))
  // })

  const handleTableChange = async() => {
    if (tableState == 'Edit') {
      setTableState('Save');
    } else {   
      await dispatch(startAnimation());
      await dispatch(editDefaultSensoryEvaluationKPIByFoodCategoryId(sensoryEvaluationKPI));           
      setTableState('Edit');
      await dispatch(stopAnimation());
    }
  };

  const handleInputChange = (index: number, field: string, value: string) => {
    const updatedData = sensoryEvaluationKPI.map((item, idx) => {
      if (idx === index) {
        return { ...item, [field]: value };
      }
      return item;
    });
    setSensoryEvaluationKpi(updatedData);
  };

  return (
    <div>
      <div className="d-flex flex-wrap mb-4 align-items-center">
        {component === 'test' ? (
          <h5>Sensory Evaluation Table</h5>
        ) : (
          <h4>Sensory Evaluation Table</h4>
        )}
        <button
          type="button"
          style={{ padding: '6px 28px' }}
          className="btn btn-primary ms-auto"
          onClick={handleTableChange}
        >
          {tableState}
        </button>
      </div>
      <div
        className={`"addTables table-responsive ${
          component === 'test' ? 'my-2' : 'my-4'
        }"`}
      >
        <table className="table withoutStrips">
          <thead>
            <tr>
              <th>Sr. no</th>
              <th>Attribute</th>
              <th>Low (1-3)</th>
              <th>Mid (4-6)</th>
              <th>High (7-9)</th>
              {/* {
                        setOfHeadings.map((val) => {
                            return <th>{val}</th>
                        })
                    } */}
            </tr>
          </thead>
          <tbody>
            {/* {
                    emptyArray.map((val, index) => {
                        const datas = (JSON.parse(data[index].description as string) as Array<any>);
                        return <tr>
                            <td scope="col">{index + 1}</td>
                            <td scope="col">{data[index].sensory_evaluation_kpi}</td>
                            {
                                val.map((datasval: string) => {
                                    const theOne = datas.find(finval => finval.key === datasval);
                                    return <td>{theOne ? theOne.value : '-'}</td>
                                })
                            }
                        </tr>
                    })
                } */}
            {sensoryEvaluationKPI.map((el, index) => {
              return (
                <tr key={index}>
                  <td scope="col">{index + 1}</td>
                  <td scope="col">{el?.sensory_evaluation_kpi}</td>
                  <td scope="col">
                    {tableState == 'Save' ? (
                      <input
                        type="text"
                        value={el?.low}
                        onChange={(e) =>
                          handleInputChange(index, 'low', e.target.value)
                        }
                      ></input>
                    ) : (
                      el?.low
                    )}
                  </td>
                  <td scope="col">
                    {tableState == 'Save' ? (
                      <input
                        type="text"
                        value={el?.mid}
                        onChange={(e) =>
                          handleInputChange(index, 'mid', e.target.value)
                        }
                      ></input>
                    ) : (
                      el?.mid
                    )}
                  </td>
                  <td scope="col">
                    {tableState == 'Save' ? (
                      <input
                        type="text"
                        value={el?.high}
                        onChange={(e) =>
                          handleInputChange(index, 'high', e.target.value)
                        }
                      ></input>
                    ) : (
                      el?.high
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
