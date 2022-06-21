import _ from "lodash";

export function IgnoreVariables(data: string, variables: string[]) {
    variables.map((variable) => {
        let index = data.toLowerCase().indexOf(variable.toLowerCase());
        while (index != -1) {
            data = `${data.slice(0, index)}${data.slice(index + variable.length)}`
            index = data.toLowerCase().indexOf(variable.toLowerCase());
        }
    })
    return data;
}

export const filterText = (data: string, startKey: RegExp, endKey: RegExp) => {
    let startRegex = data.toLowerCase().match(startKey);
    let endRegex = data.toLowerCase().match(endKey);
    if(startRegex && startRegex.index != null && endRegex){
        if (startRegex.index != -1 && endRegex.index != -1 && startRegex.index < endRegex.index) {
            return (data.slice(startRegex.index, endRegex.index).trim());
        }
    }
    return data;
}

export function convertOcrValue(data: string, variables?: string[], startKey?: RegExp, endKey?: RegExp, ) {
    if (startKey && endKey) {
        data = filterText(data, startKey, endKey);
    }
    if (variables && variables.length > 0) {
        data = IgnoreVariables(data, variables);
    }

    data = data.replace(/\n/g," ").replace(/ and | AND | And /g,",");

    var parenthesisData = data.match(/\((.+?)\)/g);
    if (parenthesisData) {
        _.map(parenthesisData, (pd) => {
            let value = pd.split("(").join("").split(")").join("").trim();
            if (value && value.indexOf(",") > - 1) {
                data= data.replace(pd, `,${value},`);
            }
        });
    }

    let newDataArray: string[] = [], convertedData: string = "";
    data.split(",").map(async (d) => {
        convertedData = "";
        if (d.includes("(") && d.includes(")")) {
            let startIndex = d.indexOf("(");
            if (startIndex > 0) {
                convertedData = d.trim();
            } else {
                convertedData = d.split("(").join("").split(")").join("").trim();
            }
        } else if (d.includes("(") || d.includes(")")) {
            d.split("(").join(")").split(")").map(d1 => {
                convertedData = d1.trim();
            })
        } else {
            convertedData = d.split("(").join("").split(")").join("").trim();
        }
        if (convertedData && convertedData.length > 0) {
            newDataArray.push(convertedData)
        }
    });

    return (newDataArray);
}