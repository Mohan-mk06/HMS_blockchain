const generateDHID = () => {
    // Format: DHID-YYYY-XXXX
    const year = new Date().getFullYear();
    const randomNumbers = Math.floor(1000 + Math.random() * 9000); // 4 digits
    return `DHID-${year}-${randomNumbers}`;
};

module.exports = { generateDHID };
