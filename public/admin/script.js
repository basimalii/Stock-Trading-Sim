// Function to update stocks collection based on user input date
async function updateAllStocks() {
    const dateInput = document.getElementById('dateInput');
    const date = dateInput.value.trim();

    // Validate date format (YYYY-MM-DD)
    if (!/^(\d{4})-(\d{2})-(\d{2})$/.test(date)) {
        alert('Invalid date format. Please enter date in YYYY-MM-DD format.');
        return;
    }

    try {
        const response = await fetch('/updateAllStocks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ date: date }) // Send date in the request body
        });
        const data = await response.text();
        document.getElementById('message').innerText = data; // Display the API response message to the user
    } catch (error) {
        console.error(error);
        document.getElementById('message').innerText = 'Failed to update all stocks collection'; // Display error message
    }
}

// Add click event listener to the button
document.getElementById('updateButton').addEventListener('click', updateAllStocks);
