// Get HTML elements

let form = document.getElementById("exceptionForm");
let tableBody = document.getElementById("tableBody");

let openCount = document.getElementById("openCount");
let resolvedCount = document.getElementById("resolvedCount");

let filterIssue = document.getElementById("filterIssueType");
let filterStatus = document.getElementById("filterStatus");

// Store all delivery issues

let issues = [];

// Submit form

form.addEventListener("submit", function(event) {

    event.preventDefault();

    let deliveryId = document.getElementById("deliveryId").value.trim();
    let customer = document.getElementById("customerName").value.trim();
    let issue = document.getElementById("issueType").value;
    let notes = document.getElementById("notes").value.trim();

    let priority = document.querySelector(
        'input[name="priority"]:checked'
    );

    if (deliveryId === "" || customer === "" ||
        issue === "" || priority === null) {

        alert("Please fill all required fields.");
        return;
    }

    let newIssue = {
        id: Date.now(),
        deliveryId: deliveryId,
        customer: customer,
        issue: issue,
        priority: priority.value,
        notes: notes,
        status: "Open"
    };

    issues.push(newIssue);

    form.reset();

    showIssues();

});

// Display issues

function showIssues() {

    tableBody.innerHTML = "";

    let open = 0;
    let resolved = 0;

    for (let i = 0; i < issues.length; i++) {

        if (issues[i].status === "Open") {
            open++;
        } else {
            resolved++;
        }

        let issueType = filterIssue.value;
        let statusType = filterStatus.value;

        if ((issueType === "All" ||
             issueType === issues[i].issue) &&
            (statusType === "All" ||
             statusType === issues[i].status)) {

            let row = document.createElement("tr");

            if (issues[i].status === "Resolved") {
                row.classList.add("resolved-row");
            }

            let data = [
                issues[i].deliveryId,
                issues[i].customer,
                issues[i].issue,
                issues[i].priority,
                issues[i].status,
                issues[i].notes || "-"
            ];

            for (let j = 0; j < data.length; j++) {

                let cell = document.createElement("td");
                cell.textContent = data[j];

                row.appendChild(cell);
            }

            let actionCell = document.createElement("td");

            let resolveButton = document.createElement("button");
            resolveButton.textContent = "Resolve";
            resolveButton.classList.add("resolve");
            resolveButton.dataset.id = issues[i].id;

            if (issues[i].status === "Resolved") {
                resolveButton.disabled = true;
            }

            let deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.classList.add("delete");
            deleteButton.dataset.id = issues[i].id;

            actionCell.appendChild(resolveButton);
            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);

            tableBody.appendChild(row);
        }
    }

    openCount.textContent = open;
    resolvedCount.textContent = resolved;

}

// Resolve and Delete buttons

tableBody.addEventListener("click", function(event) {

    let id = Number(event.target.dataset.id);

    if (event.target.classList.contains("resolve")) {

        for (let i = 0; i < issues.length; i++) {

            if (issues[i].id === id) {
                issues[i].status = "Resolved";
            }
        }

        showIssues();
    }

    if (event.target.classList.contains("delete")) {

        let answer = confirm("Are you sure you want to delete?");

        if (answer === true) {

            issues = issues.filter(function(item) {
                return item.id !== id;
            });

            showIssues();
        }
    }

});

// Filter issues

filterIssue.addEventListener("change", showIssues);
filterStatus.addEventListener("change", showIssues);
