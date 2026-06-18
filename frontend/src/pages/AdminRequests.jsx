import React, { useState, useEffect } from 'react';
import { getAllRequests, approveRequest, rejectRequest } from '../api/request';
import { getInventory } from '../api/inventory';
import { ClipboardList, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [itemMap, setItemMap] = useState({}); // To map itemId -> itemName
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch all requests
      const reqList = await getAllRequests();
      
      // Fetch inventory to map item names
      const inventoryData = await getInventory(0, 1000);
      const items = inventoryData.content || [];
      const mapping = {};
      items.forEach((item) => {
        mapping[item.id] = item.name;
      });
      setItemMap(mapping);

      // Sort by id descending (most recent first)
      const sortedReqs = [...reqList].sort((a, b) => b.id - a.id);
      setRequests(sortedReqs);
      setFilteredRequests(sortedReqs);
      setFilterStatus('ALL');
      setError('');
    } catch (err) {
      console.error(err);
      setError('Failed to fetch request logs. Please verify gateway services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (filterStatus === 'ALL') {
      setFilteredRequests(requests);
    } else {
      setFilteredRequests(requests.filter((r) => r.status === filterStatus));
    }
  }, [filterStatus, requests]);

  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      await approveRequest(id);
      await fetchData(); // Refresh request list and inventory mappings
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve request. Might be out of stock.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    setActionLoading(id);
    try {
      await rejectRequest(id);
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject request');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="badge badge-pending">Pending</span>;
      case 'APPROVED':
        return <span className="badge badge-approved">Approved</span>;
      case 'REJECTED':
        return <span className="badge badge-rejected">Rejected</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="main-content">
      <div className="dashboard-title">
        <div>
          <h1>Student Requests Management</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Review, approve, or reject student stationery request forms</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchData}>
          Refresh Requests
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="filter-row card" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem' }}>
        <div className="filter-group">
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Filter by Status:</span>
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((status) => (
            <button
              key={status}
              className={`btn btn-sm ${filterStatus === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Showing: <strong style={{ color: '#fff' }}>{filteredRequests.length}</strong> request tickets
        </div>
      </div>

      {/* Requests Table */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading student request logs...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={48} />
          <h3>No requests logged</h3>
          <p>
            {filterStatus === 'ALL' 
              ? 'There are no request tickets currently logged in the database.' 
              : `There are no requests found with status: ${filterStatus}.`}
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Req ID</th>
                <th>Student ID</th>
                <th>Item Details</th>
                <th>Qty</th>
                <th>Requested Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'center' }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr key={req.id}>
                  <td>#{req.id}</td>
                  <td>Student #{req.userId}</td>
                  <td style={{ fontWeight: '600', color: '#fff' }}>
                    {itemMap[req.itemId] || `Item ID: #${req.itemId}`}
                  </td>
                  <td>{req.quantity}</td>
                  <td>{new Date(req.createdAt).toLocaleString()}</td>
                  <td>{getStatusBadge(req.status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      {req.status === 'PENDING' ? (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleApprove(req.id)}
                            disabled={actionLoading === req.id}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleReject(req.id)}
                            disabled={actionLoading === req.id}
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Processed</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminRequests;
