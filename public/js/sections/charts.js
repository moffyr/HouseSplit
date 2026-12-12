//CHARTS SECTION
const chartDataEl = document.getElementById('chart-data-json');
const datasetToggle = document.getElementById('datasetToggle');

//core logic
//checking if chartDataEl & Chart is loaded
if (chartDataEl && typeof Chart !== 'undefined') {
  //parse plain text to json obj + call helper funciton: to render it
  const chartData = JSON.parse(chartDataEl.textContent);
  renderAllCharts(chartData);
}

//helper functions
//to render all of the charts
function renderAllCharts(data) {
  const categoryChart = new Chart(document.getElementById('categoryChart'), {
    type: 'doughnut',
    data: {
      labels: data.categories,
      datasets: [{
        data: data.allCategoryValues,
        backgroundColor: ['#e67744', '#6495ed', '#16a34a', '#d97706', '#64748b']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });

  if (datasetToggle) {
    datasetToggle.addEventListener('change', () => {
      categoryChart.data.datasets[0].data =
        datasetToggle.value === 'unsettled' ? data.unsettledCategoryValues : data.allCategoryValues;
      categoryChart.update();
    });
  }

  new Chart(document.getElementById('housemateChart'), {
    type: 'bar',
    data: {
      labels: data.memberNames,
      datasets: [{
        label: 'Total Paid (€)',
        data: data.memberValues,
        backgroundColor: ['#e67744', '#6495ed', '#16a34a']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  new Chart(document.getElementById('monthlyChart'), {
    type: 'bar',
    data: {
      labels: data.months,
      datasets: [
        {
          type: 'bar',
          label: 'Total Monthly Spend (€)',
          data: data.monthTotals,
          backgroundColor: '#6495ed'
        },
        {
          type: 'line',
          label: 'Bills & Groceries Excl. Rent (€)',
          data: data.monthBillsOnly,
          borderColor: '#e67744',
          backgroundColor: '#e67744',
          tension: 0.2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true }
      }
    }
  });
}