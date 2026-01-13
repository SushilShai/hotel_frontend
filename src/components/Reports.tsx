import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Download} from 'lucide-react';

const Reports = () => {
  // Mock Data
  const stats = [
    { label: 'Total Revenue', value: '₹12,45,000', change: '+15.5%', isPositive: true },
    { label: 'Occupancy Rate', value: '78%', change: '+5.2%', isPositive: true },
    { label: 'Expenses', value: '₹4,20,000', change: '-2.1%', isPositive: true }, // Negative expense change is good
    { label: 'Net Profit', value: '₹8,25,000', change: '+22.4%', isPositive: true },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
          <p className="text-gray-500">Overview of hotel performance and revenue</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50">
            <Calendar size={18} />
            This Month
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600">
            <Download size={18} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-gray-500 text-sm mb-2">{stat.label}</p>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{stat.value}</h3>
            <div className={`flex items-center gap-1 text-sm font-medium ${stat.isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {stat.isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              <span>{stat.change} vs last month</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart Placeholder */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Revenue Analysis</h3>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreVerticalIcon />
            </button>
          </div>
          <div className="h-64 flex items-end justify-between gap-2">
            {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
              <div key={i} className="w-full bg-orange-100 rounded-t-lg relative group">
                <div 
                  className="absolute bottom-0 left-0 right-0 bg-orange-500 rounded-t-lg transition-all duration-500 group-hover:bg-orange-600"
                  style={{ height: `${h}%` }}
                ></div>
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-4 text-xs text-gray-400">
            <span>Jan</span>
            <span>Feb</span>
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
            <span>Jul</span>
            <span>Aug</span>
            <span>Sep</span>
            <span>Oct</span>
            <span>Nov</span>
            <span>Dec</span>
          </div>
        </div>

        {/* Expenses/Categories Placeholder */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-gray-900">Expense Breakdown</h3>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreVerticalIcon />
            </button>
          </div>
          <div className="space-y-4">
            {[
              { label: 'Salaries', value: '45%', amount: '₹1,89,000', color: 'bg-blue-500' },
              { label: 'Utilities', value: '20%', amount: '₹84,000', color: 'bg-green-500' },
              { label: 'Maintenance', value: '15%', amount: '₹63,000', color: 'bg-orange-500' },
              { label: 'Inventory', value: '12%', amount: '₹50,400', color: 'bg-purple-500' },
              { label: 'Marketing', value: '8%', amount: '₹33,600', color: 'bg-pink-500' },
            ].map((item, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.label}</span>
                  <span className="font-medium text-gray-900">{item.amount}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div 
                    className={`h-2.5 rounded-full ${item.color}`} 
                    style={{ width: item.value }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const MoreVerticalIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1"/>
    <circle cx="12" cy="5" r="1"/>
    <circle cx="12" cy="19" r="1"/>
  </svg>
);

export default Reports;
