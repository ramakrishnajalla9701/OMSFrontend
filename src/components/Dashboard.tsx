import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { productOrderService, OrderStatistics, MonthlyRevenue } from '../services/productOrderService';
import { authService } from '../services/authService';
import ProductOrdersList from './ProductOrdersList';
import OrderStatisticsModal from './OrderStatisticsModal';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<OrderStatistics | null>(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [statsData, revenueData, usersData] = await Promise.all([
        productOrderService.getStatistics(),
        productOrderService.getMonthlyRevenue(),
        authService.getUsers(),
      ]);

      setStats(statsData);
      setMonthlyRevenue(revenueData.reverse());
      setUsers(usersData);
    } catch (err: any) {
      setError('Failed to load dashboard data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const currentUser = authService.getCurrentUser();

  const handleStatusClick = (status: string) => {
    setSelectedStatus(status);
    setShowStatsModal(true);
  };

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" /></div>;
  }

  const chartData = monthlyRevenue.map(item => ({
    name: `${item.month}/${item.year}`,
    revenue: item.totalRevenue,
    cost: item.totalCost,
    profit: item.totalProfit,
  }));

  const statusData = stats ? [
    { name: 'Completed', value: stats.completedOrders, fill: '#28a745' },
    { name: 'Pending', value: stats.pendingOrders, fill: '#ffc107' },
    { name: 'Other', value: stats.totalOrders - stats.completedOrders - stats.pendingOrders, fill: '#17a2b8' },
  ].filter(item => item.value > 0) : [];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Rural Weavers - Order Management Dashboard</h1>
        <p>Welcome, {currentUser?.username}!</p>
      </div>

      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      <div className="tab-navigation mb-4">
        <button 
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard & Analytics
        </button>
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Manage Orders
        </button>
      </div>

      {activeTab === 'dashboard' && (
        <>
          {/* Statistics Cards */}
          <Row className="mb-4">
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <h6>Total Orders</h6>
                  <h2>{stats?.totalOrders}</h2>
                  <small className="text-muted">POs Created</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <h6>Total PO Value</h6>
                  <h2>₹{(stats?.totalOrderValue || 0).toFixed(0)}</h2>
                  <small className="text-muted">Revenue</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card stat-card-profit">
                <Card.Body>
                  <h6>Total Profit</h6>
                  <h2>₹{(stats?.totalProfit || 0).toFixed(0)}</h2>
                  <small className="text-muted">{stats?.profitMarginPercentage.toFixed(2)}% Margin</small>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3} className="mb-3">
              <Card className="stat-card">
                <Card.Body>
                  <h6>Pending Payments</h6>
                  <h2>₹{(stats?.totalAmountPending || 0).toFixed(0)}</h2>
                  <small className="text-muted">To be Received</small>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Charts */}
          <Row className="mb-4">
            <Col lg={8} className="mb-3">
              <Card>
                <Card.Header>
                  <Card.Title className="mb-0">Monthly Revenue & Profit Trend</Card.Title>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value: any) => `₹${Number(value).toFixed(0)}`} />
                      <Legend />
                      <Line type="monotone" dataKey="revenue" stroke="#667eea" name="Revenue" strokeWidth={2} />
                      <Line type="monotone" dataKey="profit" stroke="#28a745" name="Profit" strokeWidth={2} />
                      <Line type="monotone" dataKey="cost" stroke="#dc3545" name="Cost" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
            <Col lg={4} className="mb-3">
              <Card>
                <Card.Header>
                  <Card.Title className="mb-0">Order Status Distribution</Card.Title>
                </Card.Header>
                <Card.Body>
                  {statusData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={statusData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          dataKey="value"
                        >
                          {statusData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-center text-muted">No data available</p>
                  )}
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Bar Chart for Monthly Comparison */}
          <Row className="mb-4">
            <Col lg={12}>
              <Card>
                <Card.Header>
                  <Card.Title className="mb-0">Monthly Revenue Comparison</Card.Title>
                </Card.Header>
                <Card.Body>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip formatter={(value: any) => `₹${Number(value).toFixed(0)}`} />
                      <Legend />
                      <Bar dataKey="revenue" fill="#667eea" name="Revenue" />
                      <Bar dataKey="cost" fill="#dc3545" name="Cost" />
                      <Bar dataKey="profit" fill="#28a745" name="Profit" />
                    </BarChart>
                  </ResponsiveContainer>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Summary Statistics */}
          <Row className="mb-4">
            <Col md={6} className="mb-3">
              <Card>
                <Card.Header>
                  <Card.Title className="mb-0">Financial Summary</Card.Title>
                </Card.Header>
                <Card.Body>
                  <div className="summary-item">
                    <span>Total Production Cost:</span>
                    <strong>₹{(stats?.totalProductionCost || 0).toFixed(0)}</strong>
                  </div>
                  <div className="summary-item">
                    <span>Total Amount Received:</span>
                    <strong>₹{(stats?.totalAmountReceived || 0).toFixed(0)}</strong>
                  </div>
                  <div className="summary-item">
                    <span>Profit Margin:</span>
                    <strong>{stats?.profitMarginPercentage.toFixed(2)}%</strong>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6} className="mb-3">
              <Card>
                <Card.Header>
                  <Card.Title className="mb-0">Order Statistics</Card.Title>
                </Card.Header>
                <Card.Body>
                  <div className="summary-item">
                    <span>Completed Orders:</span>
                    <strong 
                      className="clickable-stat" 
                      onClick={() => handleStatusClick('Completed')}
                      style={{ cursor: 'pointer', color: '#28a745', textDecoration: 'underline' }}
                    >
                      {stats?.completedOrders}
                    </strong>
                  </div>
                  <div className="summary-item">
                    <span>Pending Orders:</span>
                    <strong 
                      className="clickable-stat" 
                      onClick={() => handleStatusClick('Pending')}
                      style={{ cursor: 'pointer', color: '#ffc107', textDecoration: 'underline' }}
                    >
                      {stats?.pendingOrders}
                    </strong>
                  </div>
                  <div className="summary-item">
                    <span>Average PO Value:</span>
                    <strong>₹{stats && stats.totalOrders > 0 ? (stats.totalOrderValue / stats.totalOrders).toFixed(0) : 0}</strong>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </>
      )}

      {activeTab === 'orders' && (
        <ProductOrdersList users={users} />
      )}

      <OrderStatisticsModal 
        show={showStatsModal} 
        status={selectedStatus}
        onClose={() => setShowStatsModal(false)}
      />
    </div>
  );
};

export default Dashboard;
