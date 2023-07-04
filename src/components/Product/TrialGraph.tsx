import React from 'react';
import ReactApexChart from 'react-apexcharts';

const ApexChart = (props: { productFormulationTrialList: Array<any> }) => {
    const { productFormulationTrialList } = props;

     const commonKPIs = Array.from(new Set(productFormulationTrialList.map((item) => item.sensory_evaluation_kpi)));
   
    const series :any= [];
    const groupedData :any= {};

    productFormulationTrialList.forEach((item) => {
        const firstName = item.first_name;
        const kpiId = item.sensory_evaluation_kpi_id;
        const kpiValue = item.sensory_evaluation_kpi_value;

        if (!groupedData.hasOwnProperty(firstName)) {
            groupedData[firstName] = {};
        }

        if (!groupedData[firstName].hasOwnProperty(kpiId)) {
            groupedData[firstName][kpiId] = [];
        }

        groupedData[firstName][kpiId].push(kpiValue);
    });

    for (const firstName in groupedData) {
        const kpiData = groupedData[firstName];
        const data = [];

        for (const kpiId in kpiData) {
            const kpiValues = kpiData[kpiId];
            data.push(...kpiValues);
        }

        series.push({
            name: firstName,
            data: data,
        });
    }
    
    const options = {
        chart: {
            height: 350,
            type: 'radar',
            dropShadow: {
                enabled: true,
                blur: 1,
                left: 1,
                top: 1
            }
        },
        stroke: {
            width: 1
        },
        fill: {
            opacity: 0
        },
        markers: {
            size: 2
        },
        xaxis: {
            categories: commonKPIs,
        },
        yaxis: {
            min: 0,
            max: 8,
            tickAmount: 8,
            labels: {
                formatter: function (value) {
                    if (value % 2 === 0) {
                        return value.toString();
                    }
                    return '';
                }
            }
        },
        legend: {
            //   position: 'right',
            item: {
                clickable: true,
            },
            onItemClick: {
                toggleDataSeries: false,
            },
            onItemHover: {
                highlightDataSeries: false
            }
        },
    };

    return (
        <div id="chart">
            <ReactApexChart options={options} series={series} type="radar" height={350} />
        </div>
    );
};

export default ApexChart;

