
export const SensoryTable = (props: { data:Array<{
    sensory_evaluation_kpi: string,
    low: number,
    mid: number,
    high: number,
  }>,
component?: string;}) => {
    const { data, component= "" } = props;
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

    return <div>
        {component === "test" ? <h5>Sensory Evaluation Table</h5> : <h4>Sensory Evaluation Table</h4>}
        <div className={`"addTables table-responsive ${component === "test"? "my-2" : "my-4"}"`}>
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
               {
                data.map((el,index)=>{
                    return(
                        <tr key={index}>
                   <td scope="col">{index + 1}</td>
                   <td scope="col">{el?.sensory_evaluation_kpi}</td>
                   <td scope="col">{el?.low}</td>
                   <td scope="col">{el?.mid}</td>
                   <td scope="col">{el?.high}</td>
                        </tr>
                    )
                })
               }
            </tbody>
        </table>

    </div>
    </div>
};