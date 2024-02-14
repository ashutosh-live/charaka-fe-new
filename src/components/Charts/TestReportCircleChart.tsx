import React from 'react';
import ReactApexChart from 'react-apexcharts';

interface TestReportCircleChartProps {
    averageData: Array<any>;
    primaryFormulation:number
}

const TestReportCircleChart: React.FC<TestReportCircleChartProps> = (props) => {
    const { averageData,primaryFormulation} = props;

    const commonKPIs = Array.from(new Set(averageData?.map((item) => item.kpi_name)));
    const result: { [key: string]: any } = {};
   
    if (averageData && averageData.length>0)
      {
        averageData?.forEach((item) => {
            if (!result[item.formulation_name]) {
                result[item.formulation_name] = {
                    name: item.formulation_name,
                    data: [],
                    kpi: [],
                };
            }
    
            result[item.formulation_name].data.push(item.averageKpiValue.toFixed(2));
    
            if (!result[item.formulation_name].kpi.includes(item.kpi_name)) {
                result[item.formulation_name].kpi.push(item.kpi_name);
            }
        });
      }

    const output: Array<any> = Object.values(result);

    const options: ApexCharts.ApexOptions = {
        chart: {
            height: 350,
            type: 'radar',
            dropShadow: {
                enabled: true,
                blur: 1,
                left: 1,
                top: 1,
            },
            toolbar: {
                show: false, 
            },
        },
        stroke: {
            width: 1,
        },
        fill: {
            opacity: 0,
        },
        xaxis: {
            categories: commonKPIs,
        },
        yaxis: {
            min: 0,
            max: 9,
            tickAmount: 9,
        },
        legend: {
            onItemClick: {
                toggleDataSeries: true,
            },
            onItemHover: {
                highlightDataSeries: true,
            },
        },
        labels: {
            show: true,
            align: 'right',
            minWidth: 0,
            maxWidth: 160,
            style: {
                colors: [],
                fontSize: '12px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                fontWeight: 400,
                cssClass: 'apexcharts-yaxis-label',
            },
            offsetX: 0,
            offsetY: 0,
            rotate: 0,
            formatter: (value:any) => {
                return value;
            },
        },
    };
    const optionsForBar: ApexCharts.ApexOptions = {
        chart: {
            height: 350,
            type: 'bar',
            dropShadow: {
                enabled: true,
                blur: 1,
                left: 1,
                top: 1,
            },
            toolbar: {
                show: false, 
            },
        },
        stroke: {
            width: 1,
        },
        fill: {
            opacity: 1,
        },
        xaxis: {
            categories: commonKPIs,
        },
        yaxis: {
            min: 0,
            max: 9,
            tickAmount: 9,
        },
        legend: {
            onItemClick: {
                toggleDataSeries: true,
            },
            onItemHover: {
                highlightDataSeries: true,
            },
        },
        labels: {
            show: true,
            align: 'right',
            minWidth: 0,
            maxWidth: 160,
            style: {
                colors: [],
                fontSize: '12px',
                fontFamily: 'Helvetica, Arial, sans-serif',
                fontWeight: 400,
                cssClass: 'apexcharts-yaxis-label',
            },
            offsetX: 0,
            offsetY: 0,
            rotate: 0,
            formatter: (value:any) => {
                return value;
            },
        },
    };

    return (
        <div id="chart">
            <ReactApexChart options={options} series={output} type="radar" width={500} height={500} />
           {output.length >0 ? <ReactApexChart options={optionsForBar} series={output} type="bar" width={500} height={500} /> :''} 
        </div>
    );
};

export default TestReportCircleChart;
