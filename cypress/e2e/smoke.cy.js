describe("smoke", () => {
  ["/", "/posts/archive", "/posts/artists", "/trending"].forEach((path) => {
    it(`loads ${path}`, () => {
      cy.visit(path);
      cy.contains(/zxy/i).should("exist");
    });
  });
});
