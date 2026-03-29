def generate_feedback_messages(features: dict) -> list:
    """Génère des messages de coaching personnalisés basés sur les indicateurs (IA en Français)"""
    messages = []
    
    # Absences (Seuil arbitraire: > 10h)
    absences = features.get("nombre_absences", 0)
    if absences > 10:
        messages.append(f"Attention ! Tes absences ({absences}h) s'accumulent. Chaque cours est crucial pour ta réussite. Essaie d'être plus présent pour stabiliser ta situation.")
    
    # Note Contrôles (Seuil: < 10/20)
    note = features.get("notes_controles", 0)
    if note < 10:
        messages.append(f"Tes résultats actuels ({note}/20) sont fragiles. Ne baisse pas les bras ! Sollicite tes professeurs pour identifier tes points de blocage.")
    
    # Participation (Seuil: >= 4/5)
    participation = features.get("participation_cours", 0)
    if participation >= 4:
        messages.append(f"Superbe implication ! Ta note de participation ({participation}/5) montre ton sérieux. Continue d'animer la classe ainsi, c'est ta force !")
    
    # Retards (Seuil: > 3)
    retards = features.get("retards", 0)
    if retards > 3:
        messages.append(f"La ponctualité est essentielle. Tes retards répétés nuisent à ton début de cours. Un petit effort d'organisation fera une grande différence.")
            
    # Message général si aucun autre
    if not messages:
        messages.append("On croit en toi ! Utilise ces indicateurs pour progresser et sécuriser ton année.")
        
    return messages
