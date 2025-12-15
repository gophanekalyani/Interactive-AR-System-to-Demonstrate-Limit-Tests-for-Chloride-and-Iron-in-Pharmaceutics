using UnityEngine;

public class TapToInteract : MonoBehaviour
{
    private Camera cam;

    void Start()
    {
        // Get the main camera
        cam = Camera.main;
        if (cam == null)
        {
            Debug.LogWarning("TapToInteract: No Camera tagged as MainCamera. Please tag your AR Camera as MainCamera.");
        }
    }

    void Update()
    {
#if UNITY_EDITOR   // Mouse click for testing in Editor
        if (Input.GetMouseButtonDown(0))
        {
            Ray ray = cam.ScreenPointToRay(Input.mousePosition);
            if (Physics.Raycast(ray, out RaycastHit hit))
            {
                var acid = hit.collider.GetComponentInParent<AcidFill>();
                if (acid != null)
                {
                    acid.AddAcid();
                }
            }
        }
#else   // Touch input for mobile
        if (Input.touchCount > 0 && Input.GetTouch(0).phase == TouchPhase.Began)
        {
            Touch touch = Input.GetTouch(0);
            Ray ray = cam.ScreenPointToRay(touch.position);
            if (Physics.Raycast(ray, out RaycastHit hit))
            {
                var acid = hit.collider.GetComponentInParent<AcidFill>();
                if (acid != null)
                {
                    acid.AddAcid();
                }
            }
        }
#endif
    }
}
