import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import { ProductOrder, CreateProductOrderRequest, UpdateProductOrderRequest } from '../services/productOrderService';

interface Props {
  show: boolean;
  order?: ProductOrder;
  users: any[];
  onSave: (data: CreateProductOrderRequest | UpdateProductOrderRequest) => Promise<void>;
  onClose: () => void;
}

const ProductOrderForm: React.FC<Props> = ({ show, order, users, onSave, onClose }) => {
  const [formData, setFormData] = useState<any>({
    poNumber: '',
    poDate: '',
    poCompletionDate: '',
    customerName: '',
    address: '',
    assignedToUserId: '',
    productName: '',
    orderQuantityMeters: 0,
    costPerMeterPO: 0,
    costPerMeterProduction: 0,
    currentStatus: 'Pending',
    comments: '',
    metersDelivered: 0,
    amountReceived: 0,
  });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (order) {
      setFormData({
        poNumber: order.poNumber,
        poDate: order.poDate.split('T')[0],
        poCompletionDate: order.poCompletionDate.split('T')[0],
        customerName: order.customerName,
        address: order.address,
        assignedToUserId: order.assignedToUserId || '',
        productName: order.productName,
        orderQuantityMeters: order.orderQuantityMeters,
        costPerMeterPO: order.costPerMeterPO,
        costPerMeterProduction: order.costPerMeterProduction,
        currentStatus: order.currentStatus,
        comments: order.comments,
        metersDelivered: order.metersDelivered,
        amountReceived: order.amountReceived,
      });
    }
  }, [order, show]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: name.includes('Quantity') || name.includes('Cost') || name.includes('Meters') || name.includes('Amount') 
        ? parseFloat(value) || 0 
        : value,
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        // Validate file type
        if (!file.type.startsWith('image/')) {
          setError('Please upload image files only (JPG, PNG, GIF, etc.)');
          return;
        }

        // Read file as Base64
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result as string;
          setUploadedImages(prev => [...prev, base64String]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.poNumber || !formData.customerName || formData.orderQuantityMeters <= 0 || formData.costPerMeterPO <= 0) {
      setError('Please fill in all required fields correctly');
      return;
    }

    if (new Date(formData.poDate) > new Date(formData.poCompletionDate)) {
      setError('PO Completion Date must be after PO Date');
      return;
    }

    setLoading(true);
    try {
      await onSave(formData);
      handleClose();
    } catch (err: any) {
      setError(err.message || 'An error occurred while saving');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      poNumber: '',
      poDate: '',
      poCompletionDate: '',
      customerName: '',
      address: '',
      assignedToUserId: '',
      productName: '',
      orderQuantityMeters: 0,
      costPerMeterPO: 0,
      costPerMeterProduction: 0,
      currentStatus: 'Pending',
      comments: '',
      metersDelivered: 0,
      amountReceived: 0,
    });
    setUploadedImages([]);
    setError('');
    onClose();
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{order ? 'Edit Order' : 'Create New Order'}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>PO Number *</Form.Label>
                <Form.Control
                  type="text"
                  name="poNumber"
                  value={formData.poNumber}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Customer Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>PO Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="poDate"
                  value={formData.poDate}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>PO Completion Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="poCompletionDate"
                  value={formData.poCompletionDate}
                  onChange={handleChange}
                  required
                />
              </Form.Group>
            </div>
          </div>

          <Form.Group className="mb-3">
            <Form.Label>Address</Form.Label>
            <Form.Control
              as="textarea"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={2}
            />
          </Form.Group>

          <div className="row">
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Assigned To</Form.Label>
                <Form.Select
                  name="assignedToUserId"
                  value={formData.assignedToUserId}
                  onChange={handleChange}
                >
                  <option value="">Select User</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>{user.username}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
            <div className="col-md-6">
              <Form.Group className="mb-3">
                <Form.Label>Product Name</Form.Label>
                <Form.Control
                  type="text"
                  name="productName"
                  value={formData.productName}
                  onChange={handleChange}
                />
              </Form.Group>
            </div>
          </div>

          <div className="row">
            <div className="col-md-3">
              <Form.Group className="mb-3">
                <Form.Label>Order Qty (Meters) *</Form.Label>
                <Form.Control
                  type="number"
                  name="orderQuantityMeters"
                  value={formData.orderQuantityMeters}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-3">
              <Form.Group className="mb-3">
                <Form.Label>Cost/Meter (PO) *</Form.Label>
                <Form.Control
                  type="number"
                  name="costPerMeterPO"
                  value={formData.costPerMeterPO}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </Form.Group>
            </div>
            <div className="col-md-3">
              <Form.Group className="mb-3">
                <Form.Label>Cost/Meter (Prod)</Form.Label>
                <Form.Control
                  type="number"
                  name="costPerMeterProduction"
                  value={formData.costPerMeterProduction}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </Form.Group>
            </div>
            <div className="col-md-3">
              <Form.Group className="mb-3">
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="currentStatus"
                  value={formData.currentStatus}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </Form.Select>
              </Form.Group>
            </div>
          </div>

          {order && (
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Meters Delivered</Form.Label>
                  <Form.Control
                    type="number"
                    name="metersDelivered"
                    value={formData.metersDelivered}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Amount Received</Form.Label>
                  <Form.Control
                    type="number"
                    name="amountReceived"
                    value={formData.amountReceived}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                  />
                </Form.Group>
              </div>
            </div>
          )}

          <Form.Group className="mb-3">
            <Form.Label>Comments</Form.Label>
            <Form.Control
              as="textarea"
              name="comments"
              value={formData.comments}
              onChange={handleChange}
              rows={3}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Upload Images (Optional)</Form.Label>
            <Form.Control
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
            />
            <small className="text-muted">You can upload multiple images (JPG, PNG, GIF, etc.)</small>
          </Form.Group>

          {uploadedImages.length > 0 && (
            <Form.Group className="mb-3">
              <Form.Label>Uploaded Images ({uploadedImages.length})</Form.Label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '10px' }}>
                {uploadedImages.map((image, index) => (
                  <div 
                    key={index} 
                    style={{ 
                      position: 'relative', 
                      border: '1px solid #ddd', 
                      borderRadius: '4px',
                      overflow: 'hidden'
                    }}
                  >
                    <img 
                      src={image} 
                      alt={`Uploaded ${index + 1}`}
                      style={{ 
                        width: '100%', 
                        height: '100px', 
                        objectFit: 'cover'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      style={{
                        position: 'absolute',
                        top: '0',
                        right: '0',
                        background: 'rgba(220, 53, 69, 0.8)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '0 0 0 4px',
                        padding: '2px 6px',
                        cursor: 'pointer',
                        fontSize: '14px',
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </Form.Group>
          )}

          <div className="d-flex gap-2">
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Save Order'}
            </Button>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default ProductOrderForm;
