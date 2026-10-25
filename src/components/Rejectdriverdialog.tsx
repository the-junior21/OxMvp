"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button, Form, Modal, Spinner } from "react-bootstrap";

interface RejectDriverDialogProps {
  show: boolean;
  driverName: string;
  submitting: boolean;
  onCancel: () => void;
  onSubmit: (reason: string) => void;
}

export default function RejectDriverDialog({
  show,
  driverName,
  submitting,
  onCancel,
  onSubmit,
}: RejectDriverDialogProps) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (show) {
      setReason("");
      setTouched(false);
    }
  }, [show]);

  const trimmed = reason.trim();
  const invalid = touched && trimmed.length === 0;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched(true);
    if (!trimmed || submitting) return;
    onSubmit(trimmed);
  };

  return (
    <Modal
      show={show}
      onHide={() => !submitting && onCancel()}
      backdrop={submitting ? "static" : true}
      keyboard={!submitting}
      centered
      aria-labelledby="reject-driver-title"
    >
      <Form onSubmit={handleSubmit} noValidate>
        <Modal.Header closeButton={!submitting}>
          <Modal.Title id="reject-driver-title" as="h2" className="fs-5">
            Reject application
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <p className="mb-3">
            You are about to reject <strong>{driverName}</strong>. Please tell them why.
          </p>
          <Form.Group controlId="reject-reason">
            <Form.Label>Rejection reason</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              maxLength={500}
              value={reason}
              disabled={submitting}
              isInvalid={invalid}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => setTouched(true)}
              placeholder="e.g. The driving licence photo is unreadable."
            />
            <Form.Control.Feedback type="invalid">
              A rejection reason is required.
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="danger" type="submit" disabled={submitting}>
            {submitting && (
              <Spinner as="span" size="sm" animation="border" aria-hidden="true" className="me-2" />
            )}
            {submitting ? "Rejecting..." : "Reject Application"}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}