package com.sms.service;

import java.util.Map;

/**
 * Service defining operations to interact with the Solidity Smart Contract
 * on the Polygon/Ethereum Blockchain for academic record verification.
 */
public interface BlockchainService {

    /**
     * Helper to compute SHA-256 hash of student report card details.
     * @param studentId ID of the student.
     * @param academicData Map containing marks/GPA data to build the document payload.
     * @return SHA-256 hex string.
     */
    String generateCertificateHash(String studentId, Map<String, Object> academicData);

    /**
     * Publishes a certificate hash and its corresponding IPFS CID onto the blockchain ledger.
     * @param studentId Unique ID of the student.
     * @param ipfsHash IPFS Content Identifier (CID) of the uploaded report card PDF.
     * @param certHash SHA-256 cryptographic document hash signature.
     * @return Transaction Hash from the blockchain execution receipt.
     */
    String registerCertificateOnChain(String studentId, String ipfsHash, String certHash);

    /**
     * Revokes a registered certificate from the blockchain.
     * @param certHash Unique document signature hash.
     * @return Transaction Hash of the revocation.
     */
    String revokeCertificateOnChain(String certHash);

    /**
     * Directly queries the smart contract to fetch status of a document hash.
     * @param certHash Unique document signature hash.
     * @return Map containing: studentId, ipfsHash, timestamp, issuerAddress, and isValid.
     */
    Map<String, Object> verifyCertificateOnChain(String certHash);
}
