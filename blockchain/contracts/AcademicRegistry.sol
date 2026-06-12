// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title AcademicRegistry
 * @dev Store and verify cryptographic hashes of student report cards and certificates.
 */
contract AcademicRegistry {
    
    struct Certificate {
        string studentId;
        string ipfsHash;        // Decentralized storage location (IPFS CID)
        uint256 timestamp;      // Timestamp of registration
        address issuer;         // Public wallet address of the issuing Principal
        bool isValid;           // Active status of the certificate
    }

    // Mapping: document hash (SHA-256) -> Certificate Details
    mapping(bytes32 => Certificate) public certificates;
    
    // Contract Owner (Principal/School Admin Wallet)
    address public owner;

    // Events for logging on the blockchain ledger
    event CertificateRegistered(bytes32 indexed certHash, string studentId, string ipfsHash, address indexed issuer);
    event CertificateRevoked(bytes32 indexed certHash, address indexed issuer);

    modifier onlyOwner() {
        require(msg.sender == owner, "AcademicRegistry: Caller is not the authorized owner/Principal");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /**
     * @dev Register a new report card/certificate hash on the blockchain.
     * @param _certHash Unique SHA-256 hash generated from the report card content.
     * @param _studentId The unique roll number or ID of the student.
     * @param _ipfsHash The IPFS hash (CID) pointing to the report card PDF file.
     */
    function registerCertificate(
        bytes32 _certHash,
        string memory _studentId,
        string memory _ipfsHash
    ) public onlyOwner {
        require(certificates[_certHash].timestamp == 0, "AcademicRegistry: Certificate hash already registered");
        
        certificates[_certHash] = Certificate({
            studentId: _studentId,
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp,
            issuer: msg.sender,
            isValid: true
        });

        emit CertificateRegistered(_certHash, _studentId, _ipfsHash, msg.sender);
    }

    /**
     * @dev Revoke an existing certificate (in case of corrections or updates).
     * @param _certHash Unique hash of the certificate to revoke.
     */
    function revokeCertificate(bytes32 _certHash) public onlyOwner {
        require(certificates[_certHash].timestamp != 0, "AcademicRegistry: Certificate does not exist");
        require(certificates[_certHash].isValid, "AcademicRegistry: Certificate is already revoked");

        certificates[_certHash].isValid = false;

        emit CertificateRevoked(_certHash, msg.sender);
    }

    /**
     * @dev Verify a certificate by passing its hash.
     * @param _certHash Unique SHA-256 hash of the report card/certificate.
     */
    function verifyCertificate(bytes32 _certHash) public view returns (
        string memory studentId,
        string memory ipfsHash,
        uint256 timestamp,
        address issuer,
        bool isValid
    ) {
        Certificate memory cert = certificates[_certHash];
        require(cert.timestamp != 0, "AcademicRegistry: Hash not found in blockchain registry");
        return (cert.studentId, cert.ipfsHash, cert.timestamp, cert.issuer, cert.isValid);
    }
}
