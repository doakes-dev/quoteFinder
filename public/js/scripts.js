console.log("script file successfully accessed")
//Event Listeners
let authorLinks = document.querySelectorAll("a");
for (authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {
    const myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show()
    console.log(this.id);
    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
    console.log(data);
    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `<h1> ${data[0].firstName} ${data[0].lastName} </h1>
                            <p><em>Country of Origin: </em> ${data[0].country}</p>
                            <p><em>Date of Birth: </em> ${data[0].dob.substring(0,10)}</p>
                            <p><em>Date of Death: </em> ${data[0].dod.substring(0,10)}</p>
                            <p><em>Profession: </em> ${data[0].profession}</p>
                            <img src="${data[0].portrait}" width="200"><br>
                            <em>Bio:</em><br>
                            ${data[0].biography} `;
}