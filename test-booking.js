async function run() {
  const res = await fetch('http://localhost:3000/api/transfers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      rideTypeId: "whatever",
      transferType: "point_to_point",
      pickupLocation: { name: "Dubai Mall", address: "Dubai Mall", type: "custom" },
      destination: { name: "Burj Khalifa", address: "Burj Khalifa", type: "custom" },
      pickupTime: new Date().toISOString(),
      passengerCount: 1,
      luggageCount: 1,
      isRoundTrip: false,
      guestEmail: "test@example.com",
      paymentMethod: "card"
    })
  });
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}
run();
