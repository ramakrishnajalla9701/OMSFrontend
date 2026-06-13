import React, { useState, useEffect } from 'react';
import { Table, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { ProductOrder, CreateProductOrderRequest, UpdateProductOrderRequest } from '../services/productOrderService';
import { productOrderService } from '../services/productOrderService';
import { exportToExcel } from '../services/exportService';
import ProductOrderForm from './ProductOrderForm';
import './ProductOrdersList.css';

interface Props {
  users: any[];
}

const ProductOrdersList: React.FC<Props> = ({ users }) => {
  const [orders, setOrders] = useState<ProductOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ProductOrder | undefined>();
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await productOrderService.getAllOrders();
      setOrders(data);
      setError('');
    } catch (err: any) {
      setError('Failed to load orders: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setSelectedOrder(undefined);
    setShowForm(true);
  };

  const handleEdit = (order: ProductOrder) => {
    setSelectedOrder(order);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this order?')) {
      try {
        await productOrderService.deleteOrder(id);
        setOrders(orders.filter(o => o.id !== id));
      } catch (err: any) {
        setError('Failed to delete order: ' + err.message);
      }
    }
  };

  const handleSave = async (data: CreateProductOrderRequest | UpdateProductOrderRequest) => {
    try {
      if (selectedOrder) {
        const updated = await productOrderService.updateOrder(selectedOrder.id, data as UpdateProductOrderRequest);
        setOrders(orders.map(o => o.id === updated.id ? updated : o));
      } else {
        const created = await productOrderService.createOrder(data as CreateProductOrderRequest);
        setOrders([created, ...orders]);
      }
      setShowForm(false);
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to save order');
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setSelectedOrder(undefined);
  };

  const handleExportToExcel = () => {
    if (filteredOrders.length === 0) {
      setError('No orders to export');
      return;
    }
    try {
      exportToExcel(filteredOrders, 'RuralWeavers_ProductOrders');
    } catch (err: any) {
      setError('Failed to export to Excel: ' + err.message);
    }
  };

  const filteredOrders = filterStatus === 'All' 
    ? orders 
    : orders.filter(o => o.currentStatus === filterStatus);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Pending':
        return 'warning';
      case 'In Progress':
        return 'info';
      case 'Completed':
        return 'success';
      case 'On Hold':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return <div className="text-center mt-5"><Spinner animation="border" /></div>;
  }

  return (
    <div>
      {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

      <div className="orders-header mb-4">
        <div>
          <h2>Product Orders</h2>
        </div>
        <div className="button-group">
          <Button variant="primary" size="lg" onClick={handleCreateNew}>
            + New Order
          </Button>
          <Button variant="success" size="lg" onClick={handleExportToExcel} className="ms-2">
            📥 Export to Excel
          </Button>
        </div>
      </div>

      <div className="filter-section mb-3">
        <label>Filter by Status:</label>
        <select 
          className="form-select"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ maxWidth: '200px' }}
        >
          <option value="All">All</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="On Hold">On Hold</option>
        </select>
      </div>

      <div className="table-responsive">
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>PO Number</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Qty (M)</th>
              <th>Cost/M (PO)</th>
              <th>Total PO Value</th>
              <th>Status</th>
              <th>Delivered (M)</th>
              <th>Amount Received</th>
              <th>Pending</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center">No orders found</td>
              </tr>
            ) : (
              filteredOrders.map(order => (
                <tr key={order.id}>
                  <td>{order.poNumber}</td>
                  <td>{order.customerName}</td>
                  <td>{order.productName}</td>
                  <td className="text-right">{order.orderQuantityMeters.toFixed(2)}</td>
                  <td className="text-right">₹{order.costPerMeterPO.toFixed(2)}</td>
                  <td className="text-right">₹{order.totalPOValue.toFixed(2)}</td>
                  <td>
                    <Badge bg={getStatusColor(order.currentStatus)}>
                      {order.currentStatus}
                    </Badge>
                  </td>
                  <td className="text-right">{order.metersDelivered.toFixed(2)}</td>
                  <td className="text-right">₹{order.amountReceived.toFixed(2)}</td>
                  <td className="text-right">₹{order.amountToBeReceived.toFixed(2)}</td>
                  <td>
                    <Button 
                      variant="info" 
                      size="sm" 
                      onClick={() => handleEdit(order)}
                      className="me-2"
                    >
                      Edit
                    </Button>
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => handleDelete(order.id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </Table>
      </div>

      <ProductOrderForm
        show={showForm}
        order={selectedOrder}
        users={users}
        onSave={handleSave}
        onClose={handleFormClose}
      />
    </div>
  );
};

export default ProductOrdersList;
