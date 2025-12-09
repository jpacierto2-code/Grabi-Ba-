// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    APP.requireAuth(); // Ensure user is logged in

    const walletBalanceEl = document.getElementById('walletBalance');
    const driverSelect = document.getElementById('driverSelect');
    const bookRideBtn = document.getElementById('bookRideBtn');
    const bookingMessage = document.getElementById('bookingMessage');

    // Update wallet balance
    function updateWalletUI() {
        const wallet = APP.getWallet();
        walletBalanceEl.textContent = wallet.balance.toFixed(2);
    }

    // Populate driver selection
    function populateDrivers() {
        driverSelect.innerHTML = '';
        APP.drivers.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.id;
            opt.textContent = `${d.name} (Rating: ${d.rating})`;
            driverSelect.appendChild(opt);
        });
    }

    // Booking ride
    bookRideBtn.addEventListener('click', () => {
        const pickup = document.getElementById('pickup').value.trim();
        const dropoff = document.getElementById('dropoff').value.trim();
        const selectedDriverId = driverSelect.value;

        if (!pickup || !dropoff) {
            bookingMessage.textContent = 'Please enter pickup and dropoff addresses.';
            return;
        }

        // Dummy distance in km for fare calculation
        const distanceKm = Math.floor(Math.random() * 10) + 1;
        const fare = APP.calculateFare(distanceKm);
        const wallet = APP.getWallet();

        if (wallet.balance < fare) {
            bookingMessage.textContent = 'Insufficient wallet balance!';
            return;
        }

        // Deduct fare immediately
        APP.deductFare(fare);
        updateWalletUI();

        const result = APP.bookRide({
            pickup: { address: pickup },
            dropoff: { address: dropoff },
            selectedDriverId
        });

        if (result.success) {
            bookingMessage.textContent = `Ride booked! Fare: ₱${result.fare}`;
            populateCharts(); // Update charts after booking
        } else {
            bookingMessage.textContent = result.message;
        }
    });

    // Initialize charts
    let ridesChart, walletChart, driverChart;

    function populateCharts() {
        const rides = APP.getRides();
        const wallet = APP.getWallet();
        const drivers = APP.drivers;

        // Rides chart
        const rideLabels = rides.slice(0, 10).map(r => r.createdAt.split('T')[0]);
        const rideData = rides.slice(0, 10).map(r => r.fare);

        if (ridesChart) ridesChart.destroy();
        ridesChart = new Chart(document.getElementById('ridesChart'), {
            type: 'bar',
            data: {
                labels: rideLabels,
                datasets: [{
                    label: 'Fare (₱)',
                    data: rideData,
                    backgroundColor: '#00c26e'
                }]
            }
        });

        // Wallet chart
        if (walletChart) walletChart.destroy();
        walletChart = new Chart(document.getElementById('walletChart'), {
            type: 'line',
            data: {
                labels: ['Current Balance'],
                datasets: [{
                    label: 'Wallet Balance (₱)',
                    data: [wallet.balance],
                    borderColor: '#00c26e',
                    fill: false,
                    tension: 0.3
                }]
            }
        });

        // Driver ratings chart
        const driverLabels = drivers.map(d => d.name);
        const driverData = drivers.map(d => d.rating);

        if (driverChart) driverChart.destroy();
        driverChart = new Chart(document.getElementById('driverChart'), {
            type: 'bar',
            data: {
                labels: driverLabels,
                datasets: [{
                    label: 'Driver Ratings',
                    data: driverData,
                    backgroundColor: '#00c26e'
                }]
            }
        });
    }

    // Initial population
    updateWalletUI();
    populateDrivers();
    populateCharts();
});
