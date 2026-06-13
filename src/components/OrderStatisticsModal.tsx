import React, { useState, useEffect, useCallback } from 'react';
import { Modal, Table, Spinner, Alert } from 'react-bootstrap';
import { ProductOrder, productOrderService } from '../services/productOrderService';

interface Props {
  show: boolean;
  status: string;
  onClose: () => void;
}

const OrderStatisticsModal: React.FC<Props> = ({ show, status, onClose }) => {
  const [orders, setOrders] = useState<ProductOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadOrdersByStatus = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await productOrderService.getOrdersByStatus(status);
      setOrders(data);
    } catch (err: any) {
      setError('Failed to load orders: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    if (show && status) {
      loadOrdersByStatus();
    }
  }, [show, status, loadOrdersByStatus]);

  return (
    <Modal show={show} onHide={onClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>{status} Orders ({orders.length})</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        
        {loading ? (
          <div className="text-center">
            <Spinner animation="border" />
          </div>
        ) : orders.length === 0 ? (
          <p className="text-center text-muted">No orders found</p>
        ) : (
          <div className="table-responsive">
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>PO Number</th>
                  <th>Customer</th>
                  <th>Qty (Meters)</th>
                  <th>Delivered (Meters)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.id}>
                    <td>{order.poNumber}</td>
                    <td>{order.customerName}</td>
                    <td className="text-end">{order.orderQuantityMeters.toFixed(2)}</td>
                    <td className="text-end">{order.metersDelivered.toFixed(2)}</td>
                    <td>
                      <span className={`badge bg-${getStatusBg(order.currentStatus)}`}>
                        {order.currentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
};

const getStatusBg = (status: string): string => {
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

export default OrderStatisticsModal;
