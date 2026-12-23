window.addEventListener("load", function () {
    fetch("get_user.php")
        .then((r) => r.json())
        .then((data) => {
            if (!data.logged_in) return;
            const u = data.user;
            const initial = u.fullname.charAt(0).toUpperCase();

            // 1. Sidebar Name at Avatar
            document.querySelectorAll(".sidebar-user strong").forEach(el => el.textContent = u.fullname);
            document.querySelectorAll(".sidebar-user .user-avatar").forEach(el => el.textContent = initial);

            // 2. Palitan ang lahat ng hard-coded na "Jessa Dela Cruz" o "Robert Mendoza" sa page
            document.querySelectorAll("strong, h2, h3, span, p").forEach(el => {
                if (el.children.length === 0) {
                    if (el.textContent.trim() === "Jessa Dela Cruz" && u.role === "Passenger") {
                        el.textContent = u.fullname;
                    }
                    if (el.textContent.trim() === "Robert Mendoza" && u.role === "Driver") {
                        el.textContent = u.fullname;
                    }
                }
            });

            // 3. Profile Avatar Initial at Contact Info
            const pIcon = document.getElementById("profileDefaultIcon");
            const pId = document.getElementById("profileIdentifier");
            if (pIcon) pIcon.textContent = initial;
            if (pId) pId.textContent = u.identifier;
        });
});

    // 4. GRAB-STYLE LIVE RIDE SYNC ENGINE
    const RIDE_KEY = "tc_active_ride";

    function getRideState() {
        try {
            return JSON.parse(localStorage.getItem(RIDE_KEY));
        } catch (err) {
            return null;
        }
    }

    function saveRideState(data) {
        localStorage.setItem(RIDE_KEY, JSON.stringify(data));
        renderPassengerUI();
        renderDriverUI();
    }

    function clearRideState() {
        localStorage.removeItem(RIDE_KEY);
        renderPassengerUI();
        renderDriverUI();
    }

    window.addEventListener("storage", (e) => {
        if (e.key === RIDE_KEY) {
            renderPassengerUI();
            renderDriverUI();
        }
    });

    // PASSENGER DASHBOARD
    const pFormState = document.getElementById("passengerBookingFormState");
    const pSearchState = document.getElementById("passengerSearchingState");
    const pActiveState = document.getElementById("passengerActiveRideState");
    const pRatingState = document.getElementById("passengerRatingState");
    const pRadarRing = document.getElementById("passengerRadarRing");
    let currentFare = 50;

    if (pFormState) {
        const chipBtns = document.querySelectorAll(".chip-btn");
        const dropoffInput = document.getElementById("dropoffInput");
        const destSearch = document.getElementById("destinationSearch");
        const fareAmount = document.getElementById("fareAmount");
        const fareEstText = document.getElementById("fareEstimateText");
        const bookRideBtn = document.getElementById("bookRideBtn");
        const pStatus = document.getElementById("passengerStatus");

        chipBtns.forEach((chip) => {
            chip.addEventListener("click", () => {
                const place = chip.dataset.place;
                currentFare = Number(chip.dataset.fare) || 50;
                const eta = chip.dataset.eta || "3 mins";
                dropoffInput.value = place;
                destSearch.value = place;
                fareAmount.textContent = "₱" + currentFare.toFixed(2);
                fareEstText.textContent = "Cash • " + eta + " away";
            });
        });

        destSearch.addEventListener("input", () => {
            dropoffInput.value = destSearch.value;
            if (destSearch.value.trim().length > 0) {
                currentFare = 45;
                fareAmount.textContent = "₱45.00";
            }
        });

        bookRideBtn.addEventListener("click", () => {
            const pickup = document.getElementById("pickupInput").value.trim() || "Barangay Marikit";
            const dropoff = dropoffInput.value.trim();

            if (!dropoff) {
                pStatus.className = "status-banner error";
                pStatus.textContent = "Please enter or select a drop-off destination.";
                return;
            }

            pStatus.className = "status-banner";
            saveRideState({
                status: "searching",
                passengerName: "Jessa Dela Cruz",
                driverName: "Robert Mendoza (TODA #108)",
                pickup: pickup,
                dropoff: dropoff,
                fare: currentFare,
                messages: []
            });
        });

        document.getElementById("cancelRideBtn").addEventListener("click", clearRideState);

        const openPChat = document.getElementById("openPassengerChatBtn");
        const pChatBox = document.getElementById("passengerChatBox");
        openPChat.addEventListener("click", () => pChatBox.classList.toggle("hidden-tab"));

        function sendPassengerMsg(text) {
            const ride = getRideState();
            if (!ride || !text.trim()) return;
            ride.messages.push({ sender: "passenger", text: text.trim() });
            saveRideState(ride);
        }

        document.getElementById("sendPassengerChatBtn").addEventListener("click", () => {
            const inp = document.getElementById("passengerChatInput");
            sendPassengerMsg(inp.value);
            inp.value = "";
        });

        document.querySelectorAll(".q-reply").forEach((btn) => {
        btn.addEventListener("click", () => sendPassengerMsg(btn.dataset.msg));
});

        document.querySelectorAll(".q-reply").forEach((btn) => {
            btn.addEventListener("click", () => sendPassengerMsg(btn.dataset.msg));
        });

        const starBtns = document.querySelectorAll(".star-btn");
        starBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                const val = Number(btn.dataset.star);
                starBtns.forEach((s) => s.classList.toggle("active", Number(s.dataset.star) <= val));
            });
        });

        document.getElementById("finishRatingBtn").addEventListener("click", clearRideState);
    }

    function renderPassengerUI() {
        if (!pFormState) return;
        const ride = getRideState();

        pFormState.classList.add("hidden-tab");
        pSearchState.classList.add("hidden-tab");
        pActiveState.classList.add("hidden-tab");
        pRatingState.classList.add("hidden-tab");
        if (pRadarRing) pRadarRing.classList.remove("active");

        if (!ride) {
            pFormState.classList.remove("hidden-tab");
            return;
        }

        if (ride.status === "searching") {
            pSearchState.classList.remove("hidden-tab");
            if (pRadarRing) pRadarRing.classList.add("active");
            document.getElementById("searchingRouteLabel").textContent = ride.pickup + " → " + ride.dropoff;
            document.getElementById("searchingFareLabel").textContent = "₱" + ride.fare.toFixed(2) + " • Cash";
        } else if (["accepted", "arrived", "ongoing"].includes(ride.status)) {
            pActiveState.classList.remove("hidden-tab");
            document.getElementById("liveTripFare").textContent = "₱" + ride.fare.toFixed(2);
            document.getElementById("activePickupText").textContent = ride.pickup;
            document.getElementById("activeDropoffText").textContent = ride.dropoff;

            const badge = document.getElementById("liveTripStageBadge");
            const s1 = document.getElementById("step-accepted");
            const s2 = document.getElementById("step-arrived");
            const s3 = document.getElementById("step-ongoing");

            s1.classList.add("active");
            s2.classList.toggle("active", ride.status === "arrived" || ride.status === "ongoing");
            s3.classList.toggle("active", ride.status === "ongoing");

            if (ride.status === "accepted") badge.textContent = "Driver is on the way to pickup";
            if (ride.status === "arrived") badge.textContent = "Driver has arrived at pickup!";
            if (ride.status === "ongoing") badge.textContent = "Heading to drop-off destination";

            const msgBox = document.getElementById("passengerChatMessages");
            msgBox.innerHTML = ride.messages.map((m) =>
                '<div class="chat-msg ' + (m.sender === "passenger" ? "me" : "them") + '">' + m.text + '</div>'
            ).join("");
        } else if (ride.status === "completed") {
            pRatingState.classList.remove("hidden-tab");
            document.getElementById("finalPayAmount").textContent = "₱" + ride.fare.toFixed(2);
        }
    }

    // DRIVER DASHBOARD
    const dWaiting = document.getElementById("driverWaitingState");
    const dIncoming = document.getElementById("incomingRequestCard");
    const dActive = document.getElementById("driverActiveTripCard");
    let timerInterval = null;
    let driverEarnings = 850;
    let driverTrips = 8;

    if (dWaiting) {
        const onlineToggle = document.getElementById("driverOnlineToggle");
        const statusTitle = document.getElementById("driverStatusTitle");
        const statusSub = document.getElementById("driverStatusSub");

        onlineToggle.addEventListener("change", () => {
            statusTitle.textContent = onlineToggle.checked ? "Online" : "Offline";
            statusSub.textContent = onlineToggle.checked ? "Available for rides" : "Not receiving ride requests";
            renderDriverUI();
        });

        document.getElementById("simulateRequestBtn").addEventListener("click", () => {
            saveRideState({
                status: "searching",
                passengerName: "Maria Santos",
                driverName: "Robert Mendoza (TODA #108)",
                pickup: "San Jose St., Brgy. Marikit",
                dropoff: "Paluan Public Market",
                fare: 65,
                messages: []
            });
        });

        document.getElementById("declineRequestBtn").addEventListener("click", () => {
            clearInterval(timerInterval);
            timerInterval = null;
            clearRideState();
        });

        document.getElementById("acceptRequestBtn").addEventListener("click", () => {
            clearInterval(timerInterval);
            timerInterval = null;
            const ride = getRideState();
            if (!ride) return;
            ride.status = "accepted";
            saveRideState(ride);
        });

        document.getElementById("driverNextStageBtn").addEventListener("click", () => {
            const ride = getRideState();
            if (!ride) return;

            if (ride.status === "accepted") {
                ride.status = "arrived";
                saveRideState(ride);
            } else if (ride.status === "arrived") {
                ride.status = "ongoing";
                saveRideState(ride);
            } else if (ride.status === "ongoing") {
                ride.status = "completed";
                driverEarnings += ride.fare;
                driverTrips += 1;
                document.getElementById("earningsAmount").textContent = "₱" + driverEarnings.toFixed(2);
                document.getElementById("tripsCount").textContent = "🛺 " + driverTrips + " Trips";
                saveRideState(ride);
            }
        });

        const openDChat = document.getElementById("openDriverChatBtn");
        const dChatBox = document.getElementById("driverChatBox");
        openDChat.addEventListener("click", () => dChatBox.classList.toggle("hidden-tab"));

        function sendDriverMsg(text) {
            const ride = getRideState();
            if (!ride || !text.trim()) return;
            ride.messages.push({ sender: "driver", text: text.trim() });
            saveRideState(ride);
        }

        document.getElementById("sendDriverChatBtn").addEventListener("click", () => {
            const inp = document.getElementById("driverChatInput");
            sendDriverMsg(inp.value);
            inp.value = "";
        });

        document.querySelectorAll(".q-reply-driver").forEach((btn) => {
            btn.addEventListener("click", () => sendDriverMsg(btn.dataset.msg));
        });
    }

    function renderDriverUI() {
        if (!dWaiting) return;
        const ride = getRideState();
        const isOnline = document.getElementById("driverOnlineToggle").checked;

        dWaiting.classList.add("hidden-tab");
        dIncoming.classList.add("hidden-tab");
        dActive.classList.add("hidden-tab");

        if (!isOnline) {
            dWaiting.classList.remove("hidden-tab");
            dWaiting.querySelector("strong").textContent = "You are currently Offline";
            return;
        } else {
            dWaiting.querySelector("strong").textContent = "Listening for ride requests...";
        }

        if (!ride || ride.status === "completed") {
            clearInterval(timerInterval);
            timerInterval = null;
            dWaiting.classList.remove("hidden-tab");
            return;
        }

        if (ride.status === "searching") {
            dIncoming.classList.remove("hidden-tab");
            document.getElementById("reqPassengerName").textContent = ride.passengerName;
            document.getElementById("reqPickupText").textContent = ride.pickup;
            document.getElementById("reqDropoffText").textContent = ride.dropoff;
            document.getElementById("reqFareText").innerHTML = "₱" + ride.fare.toFixed(2) + ' <small style="font-size:13px; color:var(--muted); font-weight:600;">(Cash)</small>';

            if (!timerInterval) {
                let sec = 15;
                const timerEl = document.getElementById("requestTimer");
                timerEl.textContent = sec + "s";
                timerInterval = setInterval(() => {
                    sec--;
                    timerEl.textContent = sec + "s";
                    if (sec <= 0) {
                        clearInterval(timerInterval);
                        timerInterval = null;
                        clearRideState();
                    }
                }, 1000);
            }
        } else if (["accepted", "arrived", "ongoing"].includes(ride.status)) {
            clearInterval(timerInterval);
            timerInterval = null;
            dActive.classList.remove("hidden-tab");
            document.getElementById("activeTripPassenger").textContent = ride.passengerName;
            document.getElementById("activeTripFare").textContent = "₱" + ride.fare.toFixed(2);
            document.getElementById("driverPickupVal").textContent = ride.pickup;
            document.getElementById("driverDropoffVal").textContent = ride.dropoff;

            const stageLabel = document.getElementById("driverTripStageLabel");
            const nextBtn = document.getElementById("driverNextStageBtn");

            if (ride.status === "accepted") {
                stageLabel.textContent = "Heading to Pickup";
                nextBtn.textContent = "I've Arrived at Pickup";
            } else if (ride.status === "arrived") {
                stageLabel.textContent = "Waiting for Passenger";
                nextBtn.textContent = "Start Trip (Passenger On Board)";
            } else if (ride.status === "ongoing") {
                stageLabel.textContent = "Trip in Progress";
                nextBtn.textContent = "Complete Trip & Collect ₱" + ride.fare.toFixed(2);
            }

            const msgBox = document.getElementById("driverChatMessages");
            msgBox.innerHTML = "";
            ride.messages.forEach((m) => {
                const div = document.createElement("div");
                div.className = "chat-msg " + (m.sender === "driver" ? "me" : "them");
                div.textContent = m.text;
                msgBox.appendChild(div);
            });
        }
    }

       // 5. LIVE LEAFLET MAP TRACKING & BOOKINGS PAGE CONTROLS
    const mapContainer = document.getElementById("liveTrackingMap");
    const pBookingStatus = document.getElementById("passengerBookingStatus");
    const dBookingStatus = document.getElementById("driverBookingStatus");

    // Cancel & Complete Active Booking Buttons (passenger-bookings.html)
    const cancelActiveBookingBtn = document.getElementById("cancelActiveBookingBtn");
    const completeActiveBookingBtn = document.getElementById("completeActiveBookingBtn");
    const activeTripCardEl = document.querySelector(".booking-card.active-trip-card");

    if (cancelActiveBookingBtn && activeTripCardEl) {
        cancelActiveBookingBtn.addEventListener("click", () => {
            activeTripCardEl.dataset.status = "cancelled";
            const statusTag = document.getElementById("pBookingStatusTag");
            if (statusTag) {
                statusTag.className = "badge-red";
                statusTag.textContent = "Cancelled";
            }
            clearRideState();
            if (pBookingStatus) {
                pBookingStatus.className = "status-banner error";
                pBookingStatus.textContent = "Booking cancelled. Moved to Cancelled tab.";
            }
        });
    }

    if (completeActiveBookingBtn && activeTripCardEl) {
        completeActiveBookingBtn.addEventListener("click", () => {
            activeTripCardEl.dataset.status = "completed";
            const statusTag = document.getElementById("pBookingStatusTag");
            if (statusTag) {
                statusTag.className = "badge-green";
                statusTag.textContent = "Completed";
            }
            clearRideState();
            if (pBookingStatus) {
                pBookingStatus.className = "status-banner success";
                pBookingStatus.textContent = "Trip marked as Completed! Moved to Completed tab.";
            }
        });
    }

    if (mapContainer && typeof L !== "undefined") {
        // Coordinates in Barangay Marikit, Paluan, Occidental Mindoro
        let passengerCoords = [13.4168, 120.4615];
        let driverCoords = [13.4192, 120.4648];

        const map = L.map("liveTrackingMap", { zoomControl: false }).setView(passengerCoords, 16);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap"
        }).addTo(map);

        const driverIcon = L.divIcon({ className: "custom-map-pin", html: "🛺", iconSize: [38, 38] });
        const passengerIcon = L.divIcon({ className: "custom-map-pin passenger-pin", html: "🙋", iconSize: [38, 38] });

        const driverMarker = L.marker(driverCoords, { icon: driverIcon })
            .addTo(map)
            .bindPopup("Driver: Robert Mendoza (Tricycle TODA #108)");

        const passengerMarker = L.marker(passengerCoords, { icon: passengerIcon })
            .addTo(map)
            .bindPopup("Passenger: Jessa Dela Cruz (Pickup Point)");

        let routeLine = L.polyline([driverCoords, passengerCoords], {
            color: "#2c4c28",
            weight: 4,
            dashArray: "6, 8"
        }).addTo(map);

        // Sync details if user booked from Home Dashboard
        const activeRide = getRideState();
        if (activeRide) {
            const pPickup = document.getElementById("pBookingPickup");
            const pDropoff = document.getElementById("pBookingDropoff");
            const pFare = document.getElementById("pBookingFare");
            if (pPickup) pPickup.textContent = activeRide.pickup;
            if (pDropoff) pDropoff.textContent = activeRide.dropoff;
            if (pFare) pFare.textContent = "₱" + activeRide.fare.toFixed(2);

            const dPass = document.getElementById("dBookingPassenger");
            const dRoute = document.getElementById("dBookingRoute");
            const dFare = document.getElementById("dBookingFare");
            if (dPass) dPass.textContent = "Passenger: " + activeRide.passengerName;
            if (dRoute) dRoute.textContent = "● " + activeRide.pickup + " → " + activeRide.dropoff;
            if (dFare) dFare.textContent = "₱" + activeRide.fare.toFixed(2);
        }

        // Locate Driver Button
        const focusDriverBtn = document.getElementById("focusDriverMapBtn");
        if (focusDriverBtn) {
            focusDriverBtn.addEventListener("click", () => {
                map.flyTo(driverCoords, 17);
                driverMarker.openPopup();
                if (pBookingStatus) {
                    pBookingStatus.className = "status-banner success";
                    pBookingStatus.textContent = "Centered map on Driver Robert Mendoza (TODA #108).";
                }
            });
        }

        // Locate Passenger Button
        const focusPassengerBtn = document.getElementById("focusPassengerMapBtn");
        if (focusPassengerBtn) {
            focusPassengerBtn.addEventListener("click", () => {
                map.flyTo(passengerCoords, 17);
                passengerMarker.openPopup();
                if (dBookingStatus) {
                    dBookingStatus.className = "status-banner success";
                    dBookingStatus.textContent = "Centered map on Passenger pickup location.";
                }
            });
        }

        // Real Device GPS Button (🎯)
        const useGpsBtn = document.getElementById("useMyGpsBtn");
        if (useGpsBtn) {
            useGpsBtn.addEventListener("click", () => {
                if (!("geolocation" in navigator)) {
                    alert("GPS is not supported by this browser.");
                    return;
                }
                navigator.geolocation.getCurrentPosition(
                    (pos) => {
                        const realCoords = [pos.coords.latitude, pos.coords.longitude];
                        if (focusDriverBtn) {
                            passengerCoords = realCoords;
                            passengerMarker.setLatLng(passengerCoords).openPopup();
                        } else {
                            driverCoords = realCoords;
                            driverMarker.setLatLng(driverCoords).openPopup();
                        }
                        routeLine.setLatLngs([driverCoords, passengerCoords]);
                        map.flyTo(realCoords, 16);
                    },
                    () => {
                        alert("Please allow Location access in your browser to use your live GPS.");
                    }
                );
            });
        }

        // Simulate Tricycle Moving Closer to Passenger
        const simulateMoveBtn = document.getElementById("simulateMoveBtn");
        const etaBadge = document.getElementById("liveEtaBadge");
        let simInterval = null;

        if (simulateMoveBtn) {
            simulateMoveBtn.addEventListener("click", () => {
                if (simInterval) return;
                simulateMoveBtn.textContent = "🛺 Moving...";
                let step = 0;
                const totalSteps = 10;
                const startLat = driverCoords[0];
                const startLng = driverCoords[1];

                simInterval = setInterval(() => {
                    step++;
                    const progress = step / totalSteps;
                    driverCoords = [
                        startLat + (passengerCoords[0] - startLat) * progress,
                        startLng + (passengerCoords[1] - startLng) * progress
                    ];
                    driverMarker.setLatLng(driverCoords);
                    routeLine.setLatLngs([driverCoords, passengerCoords]);

                    const metersLeft = Math.max(0, Math.round(320 * (1 - progress)));
                    if (etaBadge) {
                        etaBadge.textContent = metersLeft > 0
                            ? "🛺 Approaching (" + metersLeft + "m away)"
                            : "✔ Driver has arrived at pickup!";
                    }

                    if (step >= totalSteps) {
                        clearInterval(simInterval);
                        simInterval = null;
                        simulateMoveBtn.textContent = "✔ Arrived";
                        driverMarker.bindPopup("Driver Arrived! Tricycle TODA #108 is here.").openPopup();
                        if (pBookingStatus) {
                            pBookingStatus.className = "status-banner success";
                            pBookingStatus.textContent = "Your tricycle driver has arrived at your pickup point!";
                        }
                        if (dBookingStatus) {
                            dBookingStatus.className = "status-banner success";
                            dBookingStatus.textContent = "You have arrived at the passenger pickup point!";
                        }
                    }
                }, 600);
            });
        }
    }

    // 6. INTERACTIVE PROFILE EDITING & MODALS
    const modalTriggers = document.querySelectorAll("[data-modal]");
    const closeModalBtns = document.querySelectorAll(".close-modal-btn");
    const allModals = document.querySelectorAll(".app-modal-backdrop");

    function openModal(modalId) {
        const target = document.getElementById(modalId);
        if (target) target.classList.add("open");
    }

    function closeAllModals() {
        allModals.forEach((m) => m.classList.remove("open"));
    }

    modalTriggers.forEach((btn) => {
        btn.addEventListener("click", () => openModal(btn.dataset.modal));
    });

    closeModalBtns.forEach((btn) => {
        btn.addEventListener("click", closeAllModals);
    });

    allModals.forEach((backdrop) => {
        backdrop.addEventListener("click", (e) => {
            if (e.target === backdrop) closeAllModals();
        });
    });

    const notifBellBtn = document.getElementById("notifBellBtn") || document.getElementById("notifBtn");
    if (notifBellBtn) {
        notifBellBtn.addEventListener("click", () => {
            if (document.getElementById("modal-notifications")) {
                openModal("modal-notifications");
            } else {
                alert("Notifications: Tricycle Connect service is active in Barangay Marikit, Paluan.");
            }
        });
    }

    const openEditPBtn = document.getElementById("openEditProfileModalBtn");
    if (openEditPBtn) openEditPBtn.addEventListener("click", () => openModal("modal-edit-profile"));

    const openEditDBtn = document.getElementById("openEditDriverModalBtn");
    if (openEditDBtn) openEditDBtn.addEventListener("click", () => openModal("modal-edit-driver"));

    const modalChangePhotoBtn = document.getElementById("modalChangePhotoBtn");
    if (modalChangePhotoBtn && photoInput) {
        modalChangePhotoBtn.addEventListener("click", () => photoInput.click());
    }

    const editPassengerForm = document.getElementById("editPassengerForm");
    if (editPassengerForm) {
        const savedP = JSON.parse(localStorage.getItem("tc_passenger_profile") || "null");
        if (savedP) {
            document.getElementById("displayProfileName").textContent = savedP.name;
            document.getElementById("displayProfileSub").textContent = "Customer • " + savedP.phone;
            document.getElementById("displayProfileAddr").textContent = savedP.addr;
            document.getElementById("inputPName").value = savedP.name;
            document.getElementById("inputPPhone").value = savedP.phone;
            document.getElementById("inputPAddr").value = savedP.addr;
            const sbName = document.getElementById("sidebarUserName");
            const sbLetter = document.getElementById("sidebarAvatarLetter");
            if (sbName) sbName.textContent = savedP.name;
            if (sbLetter) sbLetter.textContent = savedP.name.charAt(0).toUpperCase();
        }

        editPassengerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const updated = {
                name: document.getElementById("inputPName").value.trim(),
                phone: document.getElementById("inputPPhone").value.trim(),
                addr: document.getElementById("inputPAddr").value.trim()
            };
            localStorage.setItem("tc_passenger_profile", JSON.stringify(updated));
            document.getElementById("displayProfileName").textContent = updated.name;
            document.getElementById("displayProfileSub").textContent = "Customer • " + updated.phone;
            document.getElementById("displayProfileAddr").textContent = updated.addr;
            const sbName = document.getElementById("sidebarUserName");
            if (sbName) sbName.textContent = updated.name;
            closeAllModals();
            if (photoStatus) {
                photoStatus.className = "status-banner success";
                photoStatus.textContent = "Passenger profile updated successfully!";
            }
        });
    }

    const editDriverForm = document.getElementById("editDriverForm");
    if (editDriverForm) {
        const savedD = JSON.parse(localStorage.getItem("tc_driver_profile") || "null");
        if (savedD) {
            document.getElementById("displayDriverName").textContent = savedD.name;
            document.getElementById("displayDriverSub").textContent = "Driver • " + savedD.toda;
            document.getElementById("inputDName").value = savedD.name;
            document.getElementById("inputDToda").value = savedD.toda;
            document.getElementById("inputDLicense").value = savedD.license;
            const sbDName = document.getElementById("sidebarDriverName");
            const sbDToda = document.getElementById("sidebarDriverToda");
            if (sbDName) sbDName.textContent = savedD.name;
            if (sbDToda) sbDToda.textContent = "Driver • " + savedD.toda;
        }

        editDriverForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const updated = {
                name: document.getElementById("inputDName").value.trim(),
                toda: document.getElementById("inputDToda").value.trim(),
                license: document.getElementById("inputDLicense").value.trim()
            };
            localStorage.setItem("tc_driver_profile", JSON.stringify(updated));
            document.getElementById("displayDriverName").textContent = updated.name;
            document.getElementById("displayDriverSub").textContent = "Driver • " + updated.toda;
            const sbDName = document.getElementById("sidebarDriverName");
            const sbDToda = document.getElementById("sidebarDriverToda");
            if (sbDName) sbDName.textContent = updated.name;
            if (sbDToda) sbDToda.textContent = "Driver • " + updated.toda;
            closeAllModals();
            if (photoStatus) {
                photoStatus.className = "status-banner success";
                photoStatus.textContent = "Driver profile & license updated!";
            }
        });
    }

    renderPassengerUI();
    renderDriverUI();

// AUTO-SAVE BOOKING SA MYSQL DATABASE
document.addEventListener("click", function (e) {
    if (e.target && e.target.id === "bookRideBtn") {
        const pickup = document.getElementById("pickupInput")?.value || "Barangay Marikit";
        const dropoff = document.getElementById("dropoffInput")?.value || "";
        const fareText = document.getElementById("fareAmount")?.textContent || "50";
        const fare = parseFloat(fareText.replace("₱", "")) || 50;

        if (dropoff.trim() !== "") {
            const fd = new FormData();
            fd.append("action", "create");
            fd.append("pickup", pickup);
            fd.append("dropoff", dropoff);
            fd.append("fare", fare);
            fetch("booking_api.php", { method: "POST", body: fd });
        }
    }
});

// AUTO-LOAD LOGGED-IN USER PROFILE SA SIDEBAR AT PROFILE PAGE
fetch("get_user.php")
    .then((r) => r.json())
    .then((data) => {
        if (!data.logged_in) return;
        const u = data.user;
        const initial = u.fullname.charAt(0).toUpperCase();

        // Update Sidebar Name & Avatar Initial
        const sidebarName = document.querySelector(".sidebar-user strong");
        const sidebarAvatar = document.querySelector(".sidebar-user .user-avatar");
        if (sidebarName) sidebarName.textContent = u.fullname;
        if (sidebarAvatar) sidebarAvatar.textContent = initial;

        // Update Profile Page Name, Initial, at Mobile/Email kung may IDs/elements
        const profileName = document.getElementById("profileFullName") || document.querySelector(".profile-card h2, .profile-header h2");
        const profileIcon = document.getElementById("profileDefaultIcon");
        const profileIdentifier = document.getElementById("profileIdentifier");

        if (profileName) profileName.textContent = u.fullname;
        if (profileIcon) profileIcon.textContent = initial;
        if (profileIdentifier) profileIdentifier.textContent = u.identifier;
    });

    // AUTO-LOAD BOOKINGS HISTORY MULA SA MYSQL DATABASE
window.addEventListener("load", function () {
    const firstCard = document.querySelector(".booking-card");
    if (!firstCard || !firstCard.parentElement) return;

    fetch("booking_api.php?action=list")
        .then((r) => r.json())
        .then((data) => {
            if (!data.bookings || data.bookings.length === 0) return;
            const container = firstCard.parentElement;

            data.bookings.reverse().forEach((b) => {
                const status = b.status === "searching" ? "upcoming" : b.status;
                const badgeClass = status === "cancelled" ? "status-cancelled" : "status-completed";
                const card = document.createElement("div");
                card.className = "booking-card";
                card.setAttribute("data-status", status);
                card.innerHTML = `
                    <div class="booking-card-header">
                        <span class="booking-date">Booking #${b.id} • ${b.created_at}</span>
                        <span class="booking-status ${badgeClass}">${b.status.toUpperCase()}</span>
                    </div>
                    <div class="booking-route">
                        <div><strong>From:</strong> ${b.pickup_location}</div>
                        <div><strong>To:</strong> ${b.dropoff_location}</div>
                    </div>
                    <div class="booking-card-footer">
                        <span>Passenger: <strong>${b.passenger_name}</strong></span>
                        <strong class="booking-fare">₱${Number(b.fare).toFixed(2)}</strong>
                    </div>
                `;
                container.insertBefore(card, container.firstChild);
            });
        });
});

// DRIVER SIMULATE & TRIP CONTROLS
window.addEventListener("load", function () {
    const simBtn = document.getElementById("simulateRequestBtn");
    const waitCard = document.getElementById("driverWaitingState");
    const reqCard = document.getElementById("incomingRequestCard");
    const activeCard = document.getElementById("driverActiveTripCard");
    const acceptBtn = document.getElementById("acceptRequestBtn");
    const declineBtn = document.getElementById("declineRequestBtn");
    const nextBtn = document.getElementById("driverNextStageBtn");
    const stageLabel = document.getElementById("driverTripStageLabel");
    let step = 0;

    if (simBtn) {
        simBtn.onclick = function () {
            if (waitCard) waitCard.classList.add("hidden-tab");
            if (reqCard) reqCard.classList.remove("hidden-tab");

            // I-save din sa MySQL database para may record
            const fd = new FormData();
            fd.append("action", "create");
            fd.append("pickup", "Barangay Marikit");
            fd.append("dropoff", "Paluan Public Market");
            fd.append("fare", "50");
            fetch("booking_api.php", { method: "POST", body: fd });
        };
    }

    if (declineBtn) {
        declineBtn.onclick = function () {
            if (reqCard) reqCard.classList.add("hidden-tab");
            if (waitCard) waitCard.classList.remove("hidden-tab");
        };
    }

    if (acceptBtn) {
        acceptBtn.onclick = function () {
            step = 1;
            if (reqCard) reqCard.classList.add("hidden-tab");
            if (activeCard) activeCard.classList.remove("hidden-tab");
            if (stageLabel) stageLabel.textContent = "Heading to Pickup";
            if (nextBtn) nextBtn.textContent = "I've Arrived at Pickup";
        };
    }

    if (nextBtn) {
        nextBtn.onclick = function () {
            if (step === 1) {
                step = 2;
                if (stageLabel) stageLabel.textContent = "Arrived at Pickup";
                nextBtn.textContent = "Start Trip";
            } else if (step === 2) {
                step = 3;
                if (stageLabel) stageLabel.textContent = "Trip Ongoing";
                nextBtn.textContent = "Complete Trip & Collect Cash";
            } else {
                step = 0;
                alert("Trip Completed! ₱50.00 added to today's earnings.");
                if (activeCard) activeCard.classList.add("hidden-tab");
                if (waitCard) waitCard.classList.remove("hidden-tab");
            }
        };
    }
});

// BOOKINGS PAGE: FILTER PILLS & LIVE MYSQL RECORDS
window.addEventListener("load", function () {
    // 1. Filter Buttons (All, Upcoming, Completed, Cancelled)
    const filterPills = document.querySelectorAll(".filter-pill");
    filterPills.forEach(pill => {
        pill.onclick = function () {
            filterPills.forEach(p => p.classList.remove("active"));
            this.classList.add("active");
            const filter = this.dataset.filter;
            document.querySelectorAll(".booking-card").forEach(card => {
                const status = card.dataset.status || "completed";
                card.style.display = (filter === "all" || status === filter) ? "block" : "none";
            });
        };
    });

    // 2. Kunin ang mga na-save na bookings mula sa MySQL Database
    const isBookingsPage = window.location.pathname.includes("bookings");
    if (!isBookingsPage) return;

    const targetArea = document.querySelector(".bookings-list, .subpage-content, .bottom-sheet, main, .app-shell");
    if (!targetArea) return;

    fetch("booking_api.php?action=list")
        .then(r => r.json())
        .then(data => {
            if (!data.bookings || data.bookings.length === 0) return;
            
            const wrapper = document.createElement("div");
            wrapper.style.marginBottom = "16px";

            data.bookings.forEach(b => {
                const card = document.createElement("div");
                card.className = "booking-card";
                card.dataset.status = b.status === "searching" ? "upcoming" : b.status;
                card.style.cssText = "border:1.5px solid #079e55; border-radius:14px; padding:14px; margin-bottom:12px; background:#f5fbf7;";
                card.innerHTML = `
                    <div style="display:flex; justify-content:space-between; font-size:12px; margin-bottom:6px;">
                        <span style="color:#5a6d63; font-weight:700;">Live DB #${b.id} • ${b.created_at}</span>
                        <span style="background:#079e55; color:#fff; padding:2px 8px; border-radius:999px; font-weight:700;">${b.status.toUpperCase()}</span>
                    </div>
                    <div style="font-size:14px; margin-bottom:6px;">
                        <div><strong>Pickup:</strong> ${b.pickup_location}</div>
                        <div><strong>Drop-off:</strong> ${b.dropoff_location}</div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid #dce9e0; padding-top:8px;">
                        <span style="font-size:13px;">Passenger: <strong>${b.passenger_name}</strong></span>
                        <strong style="color:#2c4c28; font-size:16px;">₱${Number(b.fare).toFixed(2)}</strong>
                    </div>
                `;
                wrapper.appendChild(card);
            });

            const firstExistingCard = targetArea.querySelector(".booking-card");
            if (firstExistingCard) {
                firstExistingCard.parentNode.insertBefore(wrapper, firstExistingCard);
            } else {
                targetArea.appendChild(wrapper);
            }
        });
});
// DRIVER BOOKINGS PAGE: ONGOING/HISTORY TABS & IN-PAGE MOBILE ACTIONS
window.addEventListener("load", function () {
    if (!window.location.pathname.includes("driver-bookings")) return;

    const tabs = document.querySelectorAll("button, .tab-btn, .filter-pill");
    const activeCard = document.querySelector(".booking-card, .active-trip-card, .request-card");
    const recentHeading = Array.from(document.querySelectorAll("h2, h3, h4, strong")).find(el => el.textContent.includes("Recent Trips"));

    function showCardBanner(msg, bg = "#eaf6ed", color = "#176342") {
        if (!activeCard) return;
        let banner = document.getElementById("inCardStatusBanner");
        if (!banner) {
            banner = document.createElement("div");
            banner.id = "inCardStatusBanner";
            banner.style.cssText = "margin-top:12px; padding:10px 14px; border-radius:10px; font-size:13px; font-weight:700; text-align:center; transition:0.2s;";
            activeCard.appendChild(banner);
        }
        banner.style.background = bg;
        banner.style.color = color;
        banner.textContent = msg;
    }

    // 1. Ongoing & History Tabs
    tabs.forEach(tab => {
        const text = tab.textContent.trim();
        if (text === "Ongoing" || text === "History") {
            tab.style.cursor = "pointer";
            tab.onclick = function () {
                tabs.forEach(t => {
                    if (t.textContent.trim() === "Ongoing" || t.textContent.trim() === "History") {
                        t.style.background = "#eef2ef";
                        t.style.color = "#123b32";
                    }
                });
                this.style.background = "#2c4c28";
                this.style.color = "#ffffff";

                if (text === "History") {
                    if (activeCard) activeCard.style.display = "none";
                    if (recentHeading) recentHeading.scrollIntoView({ behavior: "smooth" });
                } else {
                    if (activeCard) activeCard.style.display = "block";
                }
            };
        }
    });

    // 2. Locate Passenger, Drive to Pickup, at Contact Passenger (No Browser Pop-ups)
    let tripStep = 0;
    document.querySelectorAll("button, a").forEach(btn => {
        const label = btn.textContent.trim();

        if (label.includes("Locate Passenger")) {
            btn.onclick = function (e) {
                e.preventDefault();
                showCardBanner("📍 Passenger Location: Barangay Marikit (3 mins away)");
            };
        }

        if (label.includes("Drive to Pickup")) {
            btn.onclick = function (e) {
                e.preventDefault();
                tripStep++;
                if (tripStep === 1) {
                    this.innerHTML = "✓ Arrived at Pickup";
                    this.style.background = "#079e55";
                    showCardBanner("🛺 Heading to Barangay Marikit pickup point...");
                } else if (tripStep === 2) {
                    this.innerHTML = "🏁 Complete Trip (₱50.00)";
                    showCardBanner("🛣️ Passenger on board! Heading to Paluan Public Market.");
                } else {
                    this.innerHTML = "✓ Trip Completed";
                    this.disabled = true;
                    showCardBanner("✅ Trip Completed! ₱50.00 cash fare added to earnings.");
                }
            };
        }

        if (label.includes("Contact Passenger")) {
            btn.onclick = function (e) {
                e.preventDefault();
                showCardBanner("💬 Quick message sent: \"Papunta na po ako sa pickup point ninyo.\"");
            };
        }
    });
});
// FIX PARA SA HAMBURGER MENU ICON SA CELLPHONE
document.addEventListener("click", function (e) {
    const openBtn = e.target.closest("#openSidebarBtn, .menu-toggle");
    const closeBtn = e.target.closest("#closeSidebarBtn, #sidebarOverlay");
    const sidebar = document.getElementById("appSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const navbar = document.querySelector(".navbar");

    if (openBtn) {
        e.preventDefault();
        if (sidebar) sidebar.classList.add("open");
        if (overlay) overlay.classList.add("show");
        if (navbar) navbar.classList.toggle("open");
    }

    if (closeBtn) {
        if (sidebar) sidebar.classList.remove("open");
        if (overlay) overlay.classList.remove("show");
    }
});
