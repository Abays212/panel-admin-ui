import React from 'react';
import { Card, Row, Col } from 'react-bootstrap';

const DashboardPage = () => {
  return (
    <div>
      <h2>Dashboard</h2>
      <Row>
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title>Total Pengguna</Card.Title>
              <Card.Text>1,250</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title>Total Penjualan</Card.Title>
              <Card.Text>Rp 50,000,000</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        {/* Tambahkan Card lainnya */}
      </Row>
    </div>
  );
};

export default DashboardPage;