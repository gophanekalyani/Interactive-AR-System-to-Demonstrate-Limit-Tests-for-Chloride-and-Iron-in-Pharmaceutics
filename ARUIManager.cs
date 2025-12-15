using UnityEngine;
using UnityEngine.UI;
using Vuforia;

public class ARUIManager : MonoBehaviour
{
    [Header("Scene objects (drag in Inspector)")]
    public GameObject labSetup;         // drag LabSetup (child of ImageTarget)
    public Button rescanButton;         // drag Btn_Rescan
    public Button startButton;          // drag Btn_StartPractical
    public ObserverBehaviour imageTarget; // drag ImageTarget here

    void Start()
    {
        // hide lab and UI at start
        if (labSetup != null) labSetup.SetActive(false);
        if (rescanButton != null) rescanButton.gameObject.SetActive(false);
        if (startButton != null) startButton.gameObject.SetActive(false);

        // add click listeners
        if (rescanButton != null) rescanButton.onClick.AddListener(OnRescan);
        if (startButton != null) startButton.onClick.AddListener(OnStartPractical);

        // subscribe to image target events
        if (imageTarget != null)
            imageTarget.OnTargetStatusChanged += OnTargetStatusChanged;
        else
            Debug.LogWarning("ARUIManager: imageTarget not assigned in Inspector.");
    }

    private void OnTargetStatusChanged(ObserverBehaviour behaviour, TargetStatus status)
    {
        // show UI buttons when marker is tracked
        bool visible = (status.Status == Status.TRACKED || status.Status == Status.EXTENDED_TRACKED);
        if (rescanButton != null) rescanButton.gameObject.SetActive(visible);
        if (startButton != null) startButton.gameObject.SetActive(visible);
        // if marker lost, also hide lab (optional)
        if (!visible && labSetup != null) labSetup.SetActive(false);
    }

    public void OnRescan()
    {
        // hide lab and UI; wait for detection again
        if (labSetup != null) labSetup.SetActive(false);
        if (rescanButton != null) rescanButton.gameObject.SetActive(false);
        if (startButton != null) startButton.gameObject.SetActive(false);
    }

    public void OnStartPractical()
    {
        Debug.Log("▶️ Start Practical button clicked!");
        if (labSetup != null)
        {
            labSetup.SetActive(true);
            Debug.Log("✅ LabSetup activated");
        }
        else
        {
            Debug.LogError("❌ LabSetup is NOT assigned in Inspector!");
        }

        if (rescanButton != null) rescanButton.gameObject.SetActive(true);
        if (startButton != null) startButton.gameObject.SetActive(false);
    }


    void OnDestroy()
    {
        if (imageTarget != null)
            imageTarget.OnTargetStatusChanged -= OnTargetStatusChanged;
    }
}
