"use client";

import { FormEvent, useState } from "react";
import { Button, Col, Form, Modal, Ratio, Row, Spinner } from "react-bootstrap";
import { Offer, OfferPayload } from "@/src/services/offerService";
import {
  FieldName,
  FormValues,
  NOT_TOUCHED,
  isHttpUrl,
  offerToFormValues,
  toPayload,
  validateOffer,
} from "@/src/lib/offerForm";
import OfferImage from "./OfferImage";

interface EditOfferModalProps {
  offer: Offer | null;
  submitting: boolean;
  onClose: () => void;
  onSave: (offer: Offer, payload: OfferPayload) => Promise<boolean>; // true = saved
}

function EditOfferForm({
  offer,
  submitting,
  onClose,
  onSave,
}: Omit<EditOfferModalProps, "offer"> & { offer: Offer }) {
  // mounted with key={offer._id}, so the initial state always matches the offer being edited
  const [values, setValues] = useState<FormValues>(() => offerToFormValues(offer));
  const [touched, setTouched] = useState(NOT_TOUCHED);

  const errors = validateOffer(values);
  const next = toPayload(values);
  const isDirty =
    next.title !== offer.title ||
    next.image !== offer.image ||
    next.order !== offer.order ||
    next.link !== offer.link ||
    next.active !== offer.active;

  const setField = <K extends keyof FormValues>(field: K, value: FormValues[K]) =>
    setValues((prev) => ({ ...prev, [field]: value }));
  const markTouched = (field: FieldName) => setTouched((prev) => ({ ...prev, [field]: true }));
  const showError = (field: FieldName) => touched[field] && !!errors[field];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ title: true, image: true, order: true, link: true });
    if (Object.keys(errors).length > 0 || !isDirty || submitting) return;
    await onSave(offer, next);
  };

  const previewUrl = isHttpUrl(values.image.trim()) ? values.image.trim() : undefined;

  return (
    <Form
      onSubmit={handleSubmit}
      noValidate
      // keeps Bootstrap's "scrollable" layout working: the form must be a flex column
      // that can shrink, so only Modal.Body scrolls and the header/footer stay visible
      className="d-flex flex-column flex-fill"
      style={{ minHeight: 0 }}
    >
      <Modal.Header closeButton={!submitting}>
        <Modal.Title id="edit-offer-title" as="h2" className="fs-5">
          Edit offer
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Ratio aspectRatio="16x9" className="mb-3 rounded overflow-hidden">
          <OfferImage src={previewUrl} alt={values.title.trim() || "Offer image preview"} />
        </Ratio>

        <Form.Group className="mb-3" controlId="edit-offer-title-input">
          <Form.Label>Title</Form.Label>
          <Form.Control
            type="text"
            value={values.title}
            maxLength={80}
            disabled={submitting}
            isInvalid={showError("title")}
            onChange={(e) => setField("title", e.target.value)}
            onBlur={() => markTouched("title")}
          />
          <Form.Control.Feedback type="invalid">{errors.title}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="edit-offer-image">
          <Form.Label>Image URL</Form.Label>
          <Form.Control
            type="url"
            value={values.image}
            disabled={submitting}
            isInvalid={showError("image")}
            onChange={(e) => setField("image", e.target.value)}
            onBlur={() => markTouched("image")}
          />
          <Form.Control.Feedback type="invalid">{errors.image}</Form.Control.Feedback>
        </Form.Group>

        <Row>
          <Col sm={4}>
            <Form.Group className="mb-3" controlId="edit-offer-order">
              <Form.Label>Order</Form.Label>
              <Form.Control
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={values.order}
                disabled={submitting}
                isInvalid={showError("order")}
                onChange={(e) => setField("order", e.target.value)}
                onBlur={() => markTouched("order")}
              />
              <Form.Control.Feedback type="invalid">{errors.order}</Form.Control.Feedback>
            </Form.Group>
          </Col>
          <Col sm={8}>
            <Form.Group className="mb-3" controlId="edit-offer-link">
              <Form.Label>Link</Form.Label>
              <Form.Control
                type="url"
                value={values.link}
                disabled={submitting}
                isInvalid={showError("link")}
                onChange={(e) => setField("link", e.target.value)}
                onBlur={() => markTouched("link")}
              />
              <Form.Control.Feedback type="invalid">{errors.link}</Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        <Form.Check
          type="switch"
          id="edit-offer-active"
          label={values.active ? "Active: shown in the app" : "Inactive: hidden from the app"}
          checked={values.active}
          disabled={submitting}
          onChange={(e) => setField("active", e.target.checked)}
        />
      </Modal.Body>

      <Modal.Footer>
        <Button variant="outline-secondary" type="button" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button variant="primary" type="submit" disabled={submitting || !isDirty}>
          {submitting && (
            <Spinner as="span" size="sm" animation="border" aria-hidden="true" className="me-2" />
          )}
          {submitting ? "Saving..." : "Save changes"}
        </Button>
      </Modal.Footer>
    </Form>
  );
}

export default function EditOfferModal({ offer, submitting, onClose, onSave }: EditOfferModalProps) {
  return (
    <Modal
      show={offer !== null}
      onHide={() => !submitting && onClose()}
      backdrop={submitting ? "static" : true}
      keyboard={!submitting}
      centered
      scrollable
      aria-labelledby="edit-offer-title"
    >
      {offer && (
        <EditOfferForm
          key={offer._id}
          offer={offer}
          submitting={submitting}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </Modal>
  );
}