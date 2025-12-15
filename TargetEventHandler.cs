using UnityEngine;
using Vuforia;

public class TargetEventHandler : MonoBehaviour
{
    public LabManager labManager;

    private ObserverBehaviour observerBehaviour;

    void Start()
    {
        observerBehaviour = GetComponent<ObserverBehaviour>();
        if (observerBehaviour != null)
            observerBehaviour.OnTargetStatusChanged += OnTargetStatusChanged;
    }

    private void OnTargetStatusChanged(ObserverBehaviour behaviour, TargetStatus status)
    {
        if (labManager == null) return;

        if (status.Status == Status.TRACKED || status.Status == Status.EXTENDED_TRACKED)
        {
            Debug.Log("✅ Image Target FOUND: " + behaviour.TargetName);
            labManager.OnTargetFound();
        }
        else
        {
            Debug.Log("❌ Image Target LOST");
            labManager.OnTargetLost();
        }
    }

}
