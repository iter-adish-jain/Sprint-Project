import React, { useState, useEffect } from 'react';
import { getMyRequests } from '../api/request';
import { getInventory } from '../api/inventory';
import { ClipboardList, AlertCircle, RefreshCw } from 'lucide-react';

const MyRequests = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [itemMap, setItemMap] = useState({}); // To map itemId -> itemName
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch user's requests
      const reqList = await getMyRequests();
      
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
      setError('Failed to fetch your requests. Please try again.');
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
          <h1>My Requests</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track stationery request tickets and approval logs</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchData}>
          <RefreshCw size={16} />
          <span>Refresh</span>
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
          Showing: <strong style={{ color: '#fff' }}>{filteredRequests.length}</strong> requests
        </div>
      </div>

      {/* Requests Table */}
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading request history...</p>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={48} />
          <h3>No requests found</h3>
          <p>
            {filterStatus === 'ALL' 
              ? "You haven't submitted any stationery requests yet." 
              : `You have no requests with status: ${filterStatus}.`}
          </p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Request ID</th>
                <th>Item Name</th>
                <th>Quantity</th>
                <th>Submission Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map((req) => (
                <tr key={req.id}>
                  <td>#{req.id}</td>
                  <td style={{ fontWeight: '600', color: '#fff' }}>
                    {itemMap[req.itemId] || `Item ID: #${req.itemId}`}
                  </td>
                  <td>{req.quantity}</td>
                  <td>{new Date(req.createdAt).toLocaleString()}</td>
                  <td>{getStatusBadge(req.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyRequests;
