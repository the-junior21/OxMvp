"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Badge, Button, Col, Row, Spinner, Toast, ToastContainer } from "react-bootstrap";
import { getPendingDrivers, updateDriverStatus } from "@/src/services/adminService";
import DriverCard from "@/src/components/DriverCrad";
import DriverDetailsModal from "@/src/components/Driverdetailsmodal";
import { Driver, getFullName } from "@/src/types/driver";




// ⚠️ VERIFY against your adminService / backend:
// 1. the exact status strings your backend expects
const APPROVED_STATUS = "approved";
const REJECTED_STATUS = "rejected";
// 2. the signature of updateDriverStatus. I assumed (id, status, reason?).
//    If your backend does not store a rejection reason, tell me and we add that field to it.
const approveDriver = (id: string) => updateDriverStatus(id, APPROVED_STATUS);
const rejectDriver = (id: string, reason: string) =>
  updateDriverStatus(id, REJECTED_STATUS,reason);

type ToastState = { variant: "success" | "danger"; message: string } | null;

export default function PendingDriversPage() {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<Driver | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const submittingRef = useRef(false); // blocks double clicks before state re-renders






useEffect(() => {
  let ignore = false;
console.log('we run the useeffect')
  async function loadDrivers() {
    setLoadError(false);

    try {
      const data = (await getPendingDrivers()) as Driver[];

      console.log("heres your pending ones :", data[0]);

      if (!ignore) {
        setDrivers(data);
      }
    } catch (error) {
      console.error(error);

      if (!ignore) {
        setLoadError(true);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  }

  loadDrivers();

  return () => {
    ignore = true;
  };
}, []);

  // runs an approve/reject request; the driver only leaves the list if it succeeds
  const runAction = async (
    driver: Driver,
    action: () => Promise<unknown>,
    successMessage: string,
  ): Promise<boolean> => {
    if (submittingRef.current) return false;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await action();
      setDrivers((prev) => prev.filter((d) => d._id !== driver._id));
      setSelected(null);
      setToast({ variant: "success", message: successMessage });
      return true;
    } catch (error) {
      console.error(error);
      setToast({
        variant: "danger",
        message:
          error instanceof Error && error.message
            ? error.message
            : "Something went wrong. The driver was not updated.",
      });
      return false;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleApprove = (driver: Driver) =>
    runAction(driver, () => approveDriver(driver._id), `${getFullName(driver)} was approved.`);

  const handleReject = (driver: Driver, reason: string) =>
    runAction(driver, () => rejectDriver(driver._id, reason), `${getFullName(driver)}'s application was rejected.`);

  return (
    <div className="mt-4 " style={{margin:90}}>
      <div className="d-flex align-items-center gap-2 mb-4">
        <h1 className="h4 mb-0">Pending Drivers</h1>
        {!loading && !loadError && <Badge bg="secondary">{drivers.length}</Badge>}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading pending drivers...</span>
          </Spinner>
        </div>
      ) : loadError ? (
        <Alert variant="danger" className="d-flex align-items-center justify-content-between">
          <span>Could not load pending drivers.</span>
        </Alert>
      ) : drivers.length === 0 ? (
        <div className="text-center text-muted py-5">
          <p className="fs-5 mb-1">No pending driver applications</p>
          <p className="mb-0">New applications will show up here.</p>
        </div>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {drivers.map((driver) => (
            <Col key={driver._id}>
              <DriverCard driver={driver} onViewDetails={setSelected} />
            </Col>
          ))}
        </Row>
      )}

      <DriverDetailsModal
        key={selected?._id ?? "no-driver"}
        pageStatus="pending"
        driver={selected}
        submitting={submitting}
        onClose={() => setSelected(null)}
        onApprove={handleApprove}
        onReject={handleReject}
      />

      <ToastContainer position="top-end" className="p-3 position-fixed" style={{ zIndex: 2000 }}>
        <Toast
          show={toast !== null}
          onClose={() => setToast(null)}
          delay={4000}
          autohide
          bg={toast?.variant}
          className={toast?.variant ? "text-white" : undefined}
        >
          <Toast.Body className="d-flex justify-content-between align-items-start gap-3">
            <span>{toast?.message}</span>
            <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={() => setToast(null)} />
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}