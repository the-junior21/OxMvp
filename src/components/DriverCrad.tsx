"use client";

import { useState } from "react";
import { Button, Card } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faMotorcycle,
  faPhone,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { Driver, formatDate, getFullName} from "@/src/types/driver";
import "./driver-ui.css";

export function DriverAvatar({
  name,
  src,
  size = 88,
}: {
  name: string;
  src?: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const dimensions = { width: size, height: size };

  if (!src || failed) {
    return (
      <div
        className="driver-avatar driver-avatar-fallback"
        style={{ ...dimensions, fontSize: size * 0.4 }}
        role="img"
        aria-label={`${name} (no profile photo)`}
      >
        <FontAwesomeIcon icon={faUser} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="driver-avatar"
      style={dimensions}
      src={src}
      alt={`${name} profile photo`}
      onError={() => setFailed(true)}
    />
  );
}

interface DriverCardProps {
  driver: Driver;
  onViewDetails: (driver: Driver) => void;
}


export default function DriverCard({ driver, onViewDetails }: DriverCardProps) {
  const fullName = getFullName(driver);
  const vehicle = [driver.vehicleBrand, driver.vehicleModel].filter(Boolean).join(" ");

  return (
    <Card className="driver-card h-100">
      <Card.Body className="d-flex flex-column align-items-center text-center p-4">
        <DriverAvatar name={fullName} src={driver.image} />

        <Card.Title as="h3" className="driver-card-name fs-5 mt-3 mb-1">
          {fullName}
        </Card.Title>

        <p className="text-muted mb-0">
          <FontAwesomeIcon icon={faMotorcycle} className="me-2" />
          {driver.vehicle || "Vehicle not provided"}
        </p>

        <div className="driver-card-meta d-flex justify-content-between w-100 mt-4 pt-3 small text-muted" style={{marginBottom:25}}>
          <span>
            <FontAwesomeIcon icon={faCalendar} className="me-1" />
            {formatDate(driver.createdAt)}
          </span>
          <span>
            <FontAwesomeIcon icon={faPhone} className="me-1" />
            {(driver.user?.number || "—")}
          </span>
        </div>

        <Button
          variant="primary"
          className="w-100 mt-auto"
          style={{ marginTop: 50 }}
          onClick={() => onViewDetails(driver)}
        >
          View Details
        </Button>
      </Card.Body>
    </Card>
  );
}