"use client";

import { ReactNode, useEffect, useState } from "react";
import { Badge, Button, Col, Modal, Row, Spinner } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFilePdf } from "@fortawesome/free-solid-svg-icons";
import { DriverAvatar } from "./DriverCrad";
import RejectDriverDialog from "./Rejectdriverdialog";
import {
  DOCUMENT_FIELDS,
  Driver,
  formatDate,
  getFullName,
} from "@/src/types/driver";
import "./driver-ui.css";
type DriverStatus = "pending" | "approved" | "rejected";

interface DriverDetailsModalProps {
  driver: Driver | null;
  submitting: boolean;
    pageStatus: DriverStatus;

  onClose: () => void;
  // both return true on success, false on failure (the page shows the notification)
  onApprove: (driver: Driver) => Promise<boolean>;
  onReject: (driver: Driver, reason: string) => Promise<boolean>;
}

function InfoItem({ label, value }: { label: string; value?: ReactNode }) {
  const empty = value === undefined || value === null || value === "";
  return (
    <div className="mb-3">
      <div className="driver-info-label">{label}</div>
      <div className={`driver-info-value ${empty ? "driver-info-empty" : ""}`}>
        {empty ? "Not provided" : value}
      </div>
    </div>
  );
}

function DocumentTile({
  label,
  url,
  onPreview,
}: {
  label: string;
  url?: string;
  onPreview: (label: string, url: string) => void;
}) {
  const isPdf = !!url && /\.pdf(\?|#|$)/i.test(url);

  return (
    <div>
      <div className="driver-doc-label">{label}</div>
      {!url ? (
        <div className="driver-doc-empty">No document uploaded</div>
      ) : isPdf ? (
        <a className="driver-doc-pdf" href={url} target="_blank" rel="noopener noreferrer">
          <FontAwesomeIcon icon={faFilePdf} /> Open PDF
        </a>
      ) : (
        <button
          type="button"
          className="driver-doc-thumb"
          onClick={() => onPreview(label, url)}
          aria-label={`Enlarge ${label}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={label} loading="lazy" />
        </button>
      )}
    </div>
  );
}

export default function DriverDetailsModal({
  driver,
  submitting,
  pageStatus,
  onClose,
  onApprove,
  onReject,
}: DriverDetailsModalProps) {
  const [confirmingApprove, setConfirmingApprove] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [preview, setPreview] = useState<{ label: string; url: string } | null>(null);

  // reset the little UI states whenever a different driver is opened
  const fullName = driver ? getFullName(driver) : "";

  const handleApprove = async () => {
    if (!driver) return;
    const ok = await onApprove(driver);
    if (!ok) setConfirmingApprove(false);
  };

  const handleReject = async (reason: string) => {
    if (!driver) return;
    const ok = await onReject(driver, reason);
    if (ok) setRejectOpen(false);
  };

  return (
    <>
      <Modal
        show={driver !== null}
        onHide={() => !submitting && onClose()}
        backdrop={submitting ? "static" : true}
        keyboard={!submitting}
        size="lg"
        centered
        scrollable
        aria-labelledby="driver-details-title"
      >
        {driver && (
          <>
            <Modal.Header closeButton={!submitting}>
              <div className="d-flex align-items-center gap-3">
                <DriverAvatar name={fullName} src={driver.image} size={56} />
                <div>
                  <Modal.Title id="driver-details-title" as="h2" className="fs-5 mb-1">
                    {fullName}
                  </Modal.Title>
                  <Badge bg={driver.status === "pending" ? "warning" : "secondary"} text={driver.status === "pending" ? "dark" : undefined}>
                    {driver.status || "unknown"}
                  </Badge>
                </div>
              </div>
            </Modal.Header>

            <Modal.Body>
              <section className="mb-4" aria-labelledby="personal-info">
                <h3 id="personal-info" className="driver-modal-section-title">Personal Information</h3>
                <Row>
                  <Col md={6}><InfoItem label="First name" value={driver.firstName} /></Col>
                  <Col md={6}><InfoItem label="Last name" value={driver.lastName} /></Col>
                  <Col md={6}><InfoItem label="Phone number" value={driver.user?.number} /></Col>
                  <Col md={6}><InfoItem label="Email" value={driver.user?.email} /></Col>
                  <Col md={6}><InfoItem label="Application date" value={formatDate(driver.createdAt)} /></Col>
                </Row>
              </section>

              <section className="mb-4" aria-labelledby="vehicle-info">
                <h3 id="vehicle-info" className="driver-modal-section-title">Vehicle Information</h3>
                <Row>
                  <Col md={6}><InfoItem label="Brand" value={driver.vehicleBrand} /></Col>
                  <Col md={6}><InfoItem label="Model" value={driver.vehicleModel} /></Col>
                  <Col md={6}><InfoItem label="Year" value={driver.productionYear} /></Col>
                  <Col md={6}><InfoItem label="Color" value={driver.vehicleColor} /></Col>
                  <Col md={6}><InfoItem label="Registration / plate number" value={driver.plateNumber} /></Col>
                </Row>
              </section>

              <section aria-labelledby="verification-docs">
                <h3 id="verification-docs" className="driver-modal-section-title">Verification Documents</h3>
                <Row className="g-3">
                  {DOCUMENT_FIELDS.map(({ key, label }) => (
                    <Col xs={12} sm={6} key={key}>
                      <DocumentTile
                        label={label}
                        url={driver[key]}
                        onPreview={(l, u) => setPreview({ label: l, url: u })}
                      />
                    </Col>
                  ))}
                </Row>
              </section>
              {pageStatus === "rejected" && driver.rejectionReason && (
  <div>
    <strong>Rejection Reason:</strong>
    <p>{driver.rejectionReason}</p>
  </div>
)}
            </Modal.Body>

            <Modal.Footer>
              {confirmingApprove ? (
                <>
                  <span className="me-auto fw-semibold">Approve {fullName}?</span>
                  <Button variant="outline-secondary" onClick={() => setConfirmingApprove(false)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button variant="success" onClick={handleApprove} disabled={submitting}>
                    {submitting && (
                      <Spinner as="span" size="sm" animation="border" aria-hidden="true" className="me-2" />
                    )}
                    {submitting ? "Approving..." : "Yes, approve"}
                  </Button>{/*gg*/}
                </>
              ) : (
                <>
                {pageStatus === "pending" && (
<>
                  <Button variant="danger" onClick={() => setRejectOpen(true)} disabled={submitting}>
                    Reject Application
                  </Button>
                  <Button variant="success" onClick={() => setConfirmingApprove(true)} disabled={submitting}>
                    Approve Driver
                  </Button>
                  </>
                )}
                </>
              )}
            </Modal.Footer>
          </>
        )}
      </Modal>

      <RejectDriverDialog
        show={rejectOpen && driver !== null}
        driverName={fullName}
        submitting={submitting}
        onCancel={() => setRejectOpen(false)}
        onSubmit={handleReject}
      />

      <Modal show={preview !== null} onHide={() => setPreview(null)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title as="h2" className="fs-5">{preview?.label}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview.url} alt={preview.label} className="img-fluid" />
          )}
        </Modal.Body>
      </Modal>
    </>
  );
}