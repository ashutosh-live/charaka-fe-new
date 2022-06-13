export function IgnoreVariables(data: string, variables: string[]){
    variables.map((variable) =>{
        let index = data.toLowerCase().indexOf(variable.toLowerCase());
        while(index != -1){
            data = `${data.slice(0, index)}${data.slice(index + variable.length)}`
            index = data.toLowerCase().indexOf(variable.toLowerCase());
        }
    })
    return data;
}

export const filterText = (data: string, startKey: string, endKey: string) => {
    let startIndex = data.toLowerCase().indexOf(startKey.toLowerCase());
    let endIndex = data.toLowerCase().indexOf(endKey.toLowerCase(), startIndex);
    if(startIndex != -1 && endIndex != -1){
        return(data.slice(startIndex,endIndex).trim());
    } else {
        return data;
    }
}

export function convertOcrValue(data: string, startKey?: string, endKey?: string, variables?: string[]){
    if(startKey && endKey){
        data = filterText(data, startKey,endKey);
    }
    if(variables && variables.length > 0){
        data = IgnoreVariables(data, variables);
    }
    data = data.split(".").join(",");
    let dataArray: string[] = [], newDataArray: string[] = [],    
        startIndex: number = 0, endIndex: number = 0, startCommaIndex: number = 0;
    while(data != ''){
        startCommaIndex = data.indexOf(',');
        startIndex = data.indexOf('(');
        endIndex = data.indexOf(')');
        if(startCommaIndex == -1){
            dataArray.push(data.trim());
            data = "";
        } else if(startIndex > 0 && endIndex > 0 && (startCommaIndex > endIndex)){
            dataArray.push(data.slice(0,endIndex + 1).trim())
            data = data.slice(endIndex + 1);
        } else if(startCommaIndex > 0) {
            dataArray.push(data.slice(0,startCommaIndex).trim())
            data = data.slice(startCommaIndex + 1);
        } else {
            dataArray.push(data.trim());
            data = "";
        }
        if(data.indexOf(',') == 0){
            data = data.slice(1).trim();
        }
    }
    dataArray.map(async (data)=> {
        await data.split(",").map(d => {
            if (d.includes("(") && d.includes(")")) {
                let startIndex = d.indexOf("(");
                if (startIndex > 0) {
                    newDataArray.push(d.trim());
                } else {
                    newDataArray.push(d.split("(").join("").split(")").join("").trim())
                }
            } else if (d.includes("(") || d.includes(")")) {
                d.split("(").join(")").split(")").map(d1 => {
                    newDataArray.push(d1.trim());
                })
            } else {
                newDataArray.push(d.split("(").join("").split(")").join("").trim())
            }
        });
    })
    return(newDataArray.filter(data => data.split(",").join("")));
}