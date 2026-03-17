const selectors = {
  form: () => document.getElementById("employeeForm"),
  tableBody: () => document.getElementById("tablaEmpleados"),
  inputs: {
    nombre: () => document.getElementById("empleadoNombre"),
    puesto: () => document.getElementById("empleadoPuesto"),
  },
};

export const employeeView = {
  bindFormSubmit(handler) {
    selectors.form().addEventListener("submit", (event) => {
      event.preventDefault();
      handler({
        nombre: selectors.inputs.nombre().value.trim(),
        puesto: selectors.inputs.puesto().value.trim(),
      });
    });
  },
  resetForm() {
    selectors.form().reset();
  },
  renderList(employees) {
    selectors.tableBody().innerHTML = employees
      .map(
        (employee, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${employee.nombre}</td>
          <td>${employee.puesto}</td>
        </tr>
      `
      )
      .join("");
  },
};
