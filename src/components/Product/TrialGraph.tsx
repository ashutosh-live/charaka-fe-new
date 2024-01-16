import React from 'react';
import ReactApexChart from 'react-apexcharts';

const ApexChart = (props: { productFormulationTrialList: Array<any> }) => {
    const { productFormulationTrialList } = props;

    const commonKPIs = Array.from(new Set(productFormulationTrialList.map((item) => item.sensory_evaluation_kpi)));

    const data: any = [];
    const userIdMap: any = {};
    for (const item of productFormulationTrialList) {
        const userId = item?.sensory_evaluation_kpi_user_id;
        if (!userIdMap[userId]) {
            userIdMap[userId] = {
                name: item?.first_name || '',
                data: [],
                kpi: []
            };

        }
        userIdMap[userId]?.data?.push(Number(item?.sensory_evaluation_kpi_value));
        userIdMap[userId]?.kpi?.push(item?.sensory_evaluation_kpi);
    }

    for (const userId in userIdMap) {
        const kpiObj = userIdMap[userId].kpi;
        for (let index = 0; index < commonKPIs?.length; index++) {
            const findIndex = kpiObj?.findIndex((obj1: any) => {
                return obj1 === commonKPIs[index]
            });

            if (findIndex == -1) {

                userIdMap[userId]?.data?.splice(index, 0, 0);
            }

        }
        data.push(userIdMap[userId]);
    }


    // const series =data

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
        // markers: {
        //   size: 2
        // },
        xaxis: {
            categories: commonKPIs,
        },
        yaxis: {
            min: 0,
            max: 9,
            tickAmount: 9,
        },
        legend: {
            item: {
                clickable: true,
            },
            onItemClick: {
                toggleDataSeries: true,
            },
            onItemHover: {
                highlightDataSeries: true
            }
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
            formatter: (value) => { return value },
        }


    };

    return (
        <>
            <div id="chart">
                <ReactApexChart options={options} series={data} type="radar"  width={"100%"} height={350} />
            </div>
        </>
    );
};

export default ApexChart;

