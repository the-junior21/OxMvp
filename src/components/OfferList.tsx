"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Alert,
  Badge,
  Button,
  Modal,
  Card,
  Col,
  Ratio,
  Row,
  Spinner,
  Toast,
  ToastContainer,
} from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPen, faPlus,faTrash  } from "@fortawesome/free-solid-svg-icons";
import { getOffers, Offer, OfferPayload, updateOffer,deleteOffer } from "@/src/services/offerService";
import EditOfferModal from "./EditOfferModal";
import OfferImage from "./OfferImage";

type ToastState = { variant: "success" | "danger"; message: string } | null;

const sortOffers = (list: Offer[]) => [...list].sort((a, b) => a.order - b.order);

export default function OffersList() {
  const [deleting, setDeleting] = useState(false);
  const [deletingOffer, setDeletingOffer] = useState<Offer | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const submittingRef = useRef(false); // blocks double clicks before state re-renders

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setOffers(sortOffers(await getOffers()));
    } catch (error) {
      console.error(error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  // the card only changes if the request succeeds
  const handleSave = async (offer: Offer, payload: OfferPayload): Promise<boolean> => {
    if (submittingRef.current) return false;
    submittingRef.current = true;
    setSubmitting(true);
    try {
      await updateOffer(offer._id, payload);
      setOffers((prev) =>
        sortOffers(prev.map((o) => (o._id === offer._id ? { ...o, ...payload } : o))),
      );
      setEditing(null);
      setToast({ variant: "success", message: "Offer updated." });
      return true;
    } catch (error) {
      console.error(error);
      setToast({
        variant: "danger",
        message:
          error instanceof Error && error.message
            ? error.message
            : "Could not update the offer. Please try again.",
      });
      return false;
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };
const handleDelete = async (id: string) => {
  setDeleting(true);
  try {

    await deleteOffer(id);

    setOffers((prev) => prev.filter((offer) => offer._id !== id));

    setToast({ variant: "success", message: "Offer deleted successfully." });
  } catch (error) {
    console.error(error);
    setToast({ variant: "danger", message: "Could not delete the offer." });
  }finally{
        setDeleting(false);

  }
};
  return (
    <div className="mt-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex align-items-center gap-2">
          <h1 className="h4 mb-0">Offers</h1>
          {!loading && !loadError && <Badge bg="secondary">{offers.length}</Badge>}
        </div>
        <Link href="/dashboard/offers/addOffers" className="btn btn-primary">
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Add Offer
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading offers...</span>
          </Spinner>
        </div>
      ) : loadError ? (
        <Alert variant="danger" className="d-flex align-items-center justify-content-between">
          <span>Could not load offers.</span>
          <Button size="sm" variant="outline-danger" onClick={fetchOffers}>
            Retry
          </Button>
        </Alert>
      ) : offers.length === 0 ? (
        <div className="text-center text-muted py-5">
          <p className="fs-5 mb-1">No offers yet</p>
          <p className="mb-0">Create your first offer with the Add Offer button.</p>
        </div>
      ) : (
        <Row xs={1} md={2} lg={3} className="g-4">
          {offers.map((offer) => (
            <Col key={offer._id}>
              <Card className="h-100 shadow-sm border-0">
                <Ratio aspectRatio="16x9" className="rounded-top overflow-hidden">
                  <OfferImage src={offer.image} alt={offer.title} />
                </Ratio>

                <Card.Body className="d-flex flex-column">
                  <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                    <Card.Title as="h3" className="fs-6 mb-0 text-break">
                      {offer.title}
                    </Card.Title>
                    <Badge bg={offer.active ? "success" : "secondary"}>
                      {offer.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <p className="small text-muted mb-1">Order: {offer.order}</p>
                  {offer.link ? (
                    <a
                      href={offer.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="small text-truncate d-block mb-3"
                    >
                      {offer.link}
                    </a>
                  ) : (
                    <p className="small text-muted fst-italic mb-3">No link</p>
                  )}
<div className="d-flex gap-2 mt-auto">
  <Button
    variant="outline-primary"
    className="flex-grow-1"
    onClick={() => setEditing(offer)}
  >
    <FontAwesomeIcon icon={faPen} className="me-2" />
    Edit
  </Button>

<Button
  variant="danger"
  disabled={deleting}
  onClick={() => setDeletingOffer(offer)}
>
<FontAwesomeIcon icon={faTrash} />
  Delete</Button>
</div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <EditOfferModal
        offer={editing}
        submitting={submitting}
        onClose={() => setEditing(null)}
        onSave={handleSave}
      />
      <Modal
  show={deletingOffer !== null}
  onHide={() => setDeletingOffer(null)}
  centered
>
  <Modal.Header closeButton>
    <Modal.Title>Delete Offer</Modal.Title>
  </Modal.Header>

  <Modal.Body>
    Are you sure you want to delete{" "}
    <strong>{deletingOffer?.title}</strong>?
    This action cannot be undone.
  </Modal.Body>

  <Modal.Footer>
    <Button
      variant="secondary"
      onClick={() => setDeletingOffer(null)}
    >
      Cancel
    </Button>

    <Button
      variant="danger"
      onClick={async () => {
        if (!deletingOffer) return;
        await handleDelete(deletingOffer._id);
        setDeletingOffer(null);
      }}
    >
      Delete
    </Button>
  </Modal.Footer>
</Modal>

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