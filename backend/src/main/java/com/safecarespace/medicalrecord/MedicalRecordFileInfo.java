package com.safecarespace.medicalrecord;

import java.util.UUID;

/** A file's name and size without its content, so that lists stay fast. */
public interface MedicalRecordFileInfo {

    UUID getId();

    String getFileName();

    int getSizeBytes();
}
