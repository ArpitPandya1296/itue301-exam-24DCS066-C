
import { useState } from "react";
import ParcelCard from "../components/ParcelCard";

function MyParcelsPage() {
  const [parcels, setParcels] = useState([
    {
      trackingId: "SP1001",
      destinationCity: "Ahmedabad",
      weightKg: 2,
      serviceType: "express",
      status: "booked",
      charge: 135
    },
    {
      trackingId: "SP1002",
      destinationCity: "Surat",
      weightKg: 3,
      serviceType: "standard",
      status: "in-transit",
      charge: 110
    }
  ]);

  const cancelParcel = (id) => {
    setParcels((previous) =>
      previous.map((parcel) =>
        parcel.trackingId === id
          ? { ...parcel, status: "cancelled" }
          : parcel
      )
    );
  };

  return (
    <div className="container">
      <h2>My Parcels</h2>

      {parcels.map((parcel) => (
        <ParcelCard
          key={parcel.trackingId}
          {...parcel}
          onCancel={cancelParcel}
        />
      ))}
    </div>
  );
}

export default MyParcelsPage;