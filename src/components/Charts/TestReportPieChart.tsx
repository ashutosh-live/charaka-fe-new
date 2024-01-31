import ReactApexChart from "react-apexcharts";

interface ITestReportChartProps {
    data: number[];
    labels: string[];
}

const TestReportPieChart: React.FC<ITestReportChartProps> = ({data, labels}) => {
    const options = {
        series: data,
        labels
    };
    return (
        <div id="chart">
            <ReactApexChart options={options} series={data} type="pie" width={500} height={500} />
        </div>
    )
}

export default TestReportPieChart;