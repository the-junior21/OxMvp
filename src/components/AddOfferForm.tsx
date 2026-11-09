"use client";
import { uploadImage } from "../lib/cloudinary"

import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  Col,
  Form,
  Ratio,
  Row,
  Spinner,
  Toast,
  ToastContainer,
} from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faImage } from "@fortawesome/free-solid-svg-icons";
import { createOffer, OfferPayload } from "@/src/services/offerService";

type FieldName = "title" | "image" | "order" | "link";
type FieldErrors = Partial<Record<FieldName, string>>;

interface FormValues {
  title: string;
  image: string;
  order: string; // kept as a string while typing, converted to a number on submit
  link: string;
  active: boolean;
}

const INITIAL_VALUES: FormValues = {
  title: "",
  image: "",
  order: "1",
  link: "",
  active: true,
};

const NOT_TOUCHED: Record<FieldName, boolean> = {
  title: false,
  image: false,
  order: false,
  link: false,
};

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  const title = values.title.trim();
  if (!title) errors.title = "Title is required.";
  else if (title.length < 2) errors.title = "Title must be at least 2 characters.";

  const image = values.image.trim();
  if (!image) errors.image = "Image URL is required.";
  else if (!isHttpUrl(image)) errors.image = "Enter a valid URL starting with http:// or https://";

  const order = values.order.trim();
  if (!order) errors.order = "Order is required.";
  else if (!/^\d+$/.test(order)) errors.order = "Order must be a whole number (0 or higher).";

  const link = values.link.trim();
  if (!link) errors.link = "Link is required.";
  else if (!isHttpUrl(link)) errors.link = "Enter a valid URL starting with http:// or https://";

  return errors;
}

type ToastState = { variant: "success" | "danger"; message: string } | null;

export default function AddOfferForm() {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState(NOT_TOUCHED);
  const [submitting, setSubmitting] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
const [uploading, setUploading] = useState(false);
  const submittingRef = useRef(false); // blocks double clicks before the state re-renders

  const errors = validate(values);
  const imageUrl = values.image.trim();
  const previewable = isHttpUrl(imageUrl);

  // a new URL gets a fresh chance to load
  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);//last

  const setField = <K extends keyof FormValues>(field: K, value: FormValues[K]) =>
    setValues((prev) => ({ ...prev, [field]: value }));

  const markTouched = (field: FieldName) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const showError = (field: FieldName) => touched[field] && !!errors[field];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setTouched({ title: true, image: true, order: true, link: true });
    if (Object.keys(errors).length > 0) return;

    const payload: OfferPayload = {
      title: values.title.trim(),
      image: values.image.trim(),
      active: values.active, // real boolean
      order: Number(values.order), // real number
      link: values.link.trim(),
    };

    submittingRef.current = true;
    setSubmitting(true);
    try {
      await createOffer(payload);
      setToast({ variant: "success", message: "Offer created successfully." });
      setValues(INITIAL_VALUES);
      setTouched(NOT_TOUCHED);
    } catch (error) {
      console.error(error);
      setToast({
        variant: "danger",
        message:
          error instanceof Error && error.message
            ? error.message
            : "Could not create the offer. Please try again.",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-4">
      <div className="d-flex align-items-center gap-3 mb-4">
        <Button
          variant="outline-secondary"
          size="sm"
          onClick={() => router.back()}
          aria-label="Go back"
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </Button>
        <div>
          <h1 className="h4 mb-0">Add Offer</h1>
          <p className="text-muted small mb-0">Create a new offer for the OX app.</p>
        </div>
      </div>

      <Form onSubmit={handleSubmit} noValidate>
        <Row className="g-4">
          <Col lg={7}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4">
                <Form.Group className="mb-3" controlId="offer-title">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    type="text"
                    value={values.title}
                    maxLength={80}
                    disabled={submitting}
                    placeholder="e.g. Grocery delivery, 20% off"
                    isInvalid={showError("title")}
                    onChange={(e) => setField("title", e.target.value)}
                    onBlur={() => markTouched("title")}
                  />
                  <Form.Control.Feedback type="invalid">{errors.title}</Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="offer-image">
  <Form.Label>Offer Image</Form.Label>

  <Form.Control
    type="file"
    accept="image/*"
    disabled={submitting || uploading}
    isInvalid={showError("image")}
    onChange={(e) => {
  const file = (e.target as HTMLInputElement).files?.[0] || null;

      setSelectedImage(file);
      setField("image", file ? "selected" : "");
      setImageFailed(false);
      markTouched("image");
    }}
  />

  <Form.Text muted>
    Select an image from your device.
  </Form.Text>

  <Form.Control.Feedback type="invalid">
    {errors.image}
  </Form.Control.Feedback>
</Form.Group>

                <Row>
                  <Col sm={4}>
                    <Form.Group className="mb-3" controlId="offer-order">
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
                    <Form.Group className="mb-3" controlId="offer-link">
                      <Form.Label>Link</Form.Label>
                      <Form.Control
                        type="url"
                        value={values.link}
                        disabled={submitting}
                        placeholder="https://example.com/offer"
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
                  id="offer-active"
                  className="mb-4"
                  label={values.active ? "Active: shown in the app" : "Inactive: hidden from the app"}
                  checked={values.active}
                  disabled={submitting}
                  onChange={(e) => setField("active", e.target.checked)}
                />

                <div className="d-flex justify-content-end gap-2">
                  <Button
                    variant="outline-secondary"
                    type="button"
                    disabled={submitting}
                    onClick={() => router.back()}
                  >
                    Cancel
                  </Button>
                  <Button variant="primary" type="submit" disabled={submitting}>
                    {submitting && (
                      <Spinner as="span" size="sm" animation="border" aria-hidden="true" className="me-2" />
                    )}
                    {submitting ? "Creating..." : "Create Offer"}
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={5}>
            <Card className="shadow-sm border-0">
              <Card.Body className="p-4">
                <h2 className="h6 text-uppercase text-muted mb-3">Preview</h2>

                <div aria-live="polite">
                  <Ratio aspectRatio="16x9">
                    {!imageUrl ? (
                      <div className="d-flex flex-column align-items-center justify-content-center bg-light rounded text-muted">
                        <FontAwesomeIcon icon={faImage} size="2x" className="mb-2" />
                        <span className="small">Image preview appears here</span>
                      </div>
                    ) : !previewable ? (
                      <div className="d-flex align-items-center justify-content-center bg-light rounded text-muted small px-3 text-center">
                        Enter a valid http(s) URL to see the preview
                      </div>
                    ) : imageFailed ? (
                      <div className="d-flex flex-column align-items-center justify-content-center bg-light rounded text-danger small px-3 text-center">
                        <FontAwesomeIcon icon={faImage} size="2x" className="mb-2" />
                        Couldn&apos;t load this image. Check the URL.
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imageUrl}
                        alt={values.title.trim() ? `Preview of ${values.title.trim()}` : "Offer image preview"}
                        className="rounded"
                        style={{ objectFit: "cover" }}
                        onError={() => setImageFailed(true)}
                      />
                    )}
                  </Ratio>
                </div>

                <div className="d-flex align-items-center justify-content-between mt-3">
                  <span className="fw-semibold text-break">
                    {values.title.trim() || "Offer title"}
                  </span>
                  <Badge bg={values.active ? "success" : "secondary"}>
                    {values.active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Form>

      <ToastContainer position="top-end" className="p-3 position-fixed" style={{ zIndex: 2000 }}>
        <Toast
          show={toast !== null}
          onClose={() => setToast(null)}
          delay={4000}
          autohide
          bg={toast?.variant}
          className={toast ? "text-white" : undefined}
        >
          <Toast.Body className="d-flex justify-content-between align-items-start gap-3">
            <span>{toast?.message}</span>
            <button
              type="button"
              className="btn-close btn-close-white"
              aria-label="Close"
              onClick={() => setToast(null)}
            />
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}